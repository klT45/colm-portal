// read-excel-file 只提供子路径导出，浏览器端需显式引 /browser。
// 用 readSheet 而非默认导出：默认导出返回 { sheet, data }[]，readSheet 直接返回首个工作表的二维行数据。
import { readSheet } from 'read-excel-file/browser';
import { buildDefaultPassword, buildUsername } from './pinyinCredentials';

/**
 * 解析「姓名 + 邮箱」表格，生成批量导入内部用户所需的行数据。
 *
 * 支持 .xlsx / .xls（read-excel-file）与 .csv（内置解析，兼容带引号字段）。
 * 表头识别中英文别名，列顺序任意。
 */

export interface ParsedUserRow {
  /** 表格中的行号（含表头，从 1 开始），用于回显错误位置 */
  rowNumber: number;
  realName: string;
  email: string;
  phone: string;
  username: string;
  /** 姓名拼音 + 123 */
  password: string;
  /** 该行无法导入的原因，为空表示可导入 */
  error?: string;
}

export interface ParseResult {
  rows: ParsedUserRow[];
  /** 整体错误（如缺少必需列），此时 rows 为空 */
  fatalError?: string;
}

const NAME_HEADERS = ['姓名', '真实姓名', '名字', '用户姓名', 'name', 'realname', 'real name', 'full name', 'fullname'];
const EMAIL_HEADERS = ['邮箱', '电子邮箱', '邮件', '电子邮件', 'email', 'e-mail', 'mail', 'email address'];
const PHONE_HEADERS = ['手机号', '手机', '电话', '联系电话', '手机号码', 'phone', 'mobile', 'telephone', 'tel'];
const USERNAME_HEADERS = ['用户名', '账号', '登录名', 'username', 'user name', 'account', 'login'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * 表头归一化。
 *
 * 除大小写和空白，还要去掉「手机号（可选）」「姓名*」这类补充标记，
 * 否则用户按模板填的表反而匹配不上（模板自身表头就带（可选））。
 */
const normalizeHeader = (value: unknown): string =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    // 去掉中英文括号及其内容，如「（可选）」「(optional)」
    .replace(/[（(][^）)]*[）)]/g, '')
    // 去掉必填星号与尾随冒号
    .replace(/[*＊]/g, '')
    .replace(/[:：]\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();

const matchColumn = (headers: string[], aliases: string[]): number =>
  headers.findIndex((h) => aliases.includes(h));

const cellToString = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return '';
  // 手机号在表格里常被识别为数字，避免出现 1.3812345678e10 这种科学计数法
  if (typeof value === 'number') {
    return Number.isInteger(value) ? String(value) : String(value);
  }
  return String(value).trim();
};

/** 解析 CSV 文本，支持双引号包裹字段与字段内逗号/换行 */
const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  // 去掉 BOM，否则首列表头匹配不上
  const src = text.replace(/^﻿/, '');

  for (let i = 0; i < src.length; i++) {
    const char = src[i];

    if (inQuotes) {
      if (char === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
};

const readFileAsText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file, 'UTF-8');
  });

/** 把二维表格数据转成待导入行，并就地校验 */
const buildRows = (table: unknown[][]): ParseResult => {
  const nonEmptyRows = table.filter((r) => r.some((c) => cellToString(c) !== ''));
  if (nonEmptyRows.length === 0) {
    return { rows: [], fatalError: '文件内容为空' };
  }

  const headers = nonEmptyRows[0].map(normalizeHeader);
  const nameIdx = matchColumn(headers, NAME_HEADERS);
  const emailIdx = matchColumn(headers, EMAIL_HEADERS);
  const phoneIdx = matchColumn(headers, PHONE_HEADERS);
  const usernameIdx = matchColumn(headers, USERNAME_HEADERS);

  if (nameIdx === -1 || emailIdx === -1) {
    const missing = [nameIdx === -1 ? '姓名' : null, emailIdx === -1 ? '邮箱' : null]
      .filter(Boolean)
      .join('、');
    return {
      rows: [],
      fatalError: `表头缺少必需列：${missing}。首行需包含「姓名」和「邮箱」两列（也接受 name / email）。`,
    };
  }

  const seenEmails = new Set<string>();
  const rows: ParsedUserRow[] = [];

  // 从第 2 行开始是数据行；rowNumber 以原始表格行号呈现，便于用户回表格定位
  for (let i = 1; i < nonEmptyRows.length; i++) {
    const raw = nonEmptyRows[i];
    const realName = cellToString(raw[nameIdx]);
    const email = cellToString(raw[emailIdx]);
    const phone = phoneIdx === -1 ? '' : cellToString(raw[phoneIdx]);
    const explicitUsername = usernameIdx === -1 ? '' : cellToString(raw[usernameIdx]);

    const password = buildDefaultPassword(realName);
    const username = explicitUsername || buildUsername(realName, email);

    let error: string | undefined;
    if (!realName) {
      error = '姓名为空';
    } else if (!email) {
      error = '邮箱为空';
    } else if (!EMAIL_PATTERN.test(email)) {
      error = '邮箱格式不正确';
    } else if (!password) {
      error = '姓名无法转换为拼音，请手动填写用户名与密码';
    } else if (!username) {
      error = '无法生成用户名';
    } else if (seenEmails.has(email.toLowerCase())) {
      error = '文件内邮箱重复';
    }

    if (!error) {
      seenEmails.add(email.toLowerCase());
    }

    rows.push({
      rowNumber: i + 1,
      realName,
      email,
      phone,
      username,
      password,
      error,
    });
  }

  if (rows.length === 0) {
    return { rows: [], fatalError: '文件中只有表头，没有数据行' };
  }

  return { rows };
};

/** 解析上传的表格文件（.xlsx / .xls / .csv） */
export const parseUserFile = async (file: File): Promise<ParseResult> => {
  const lower = file.name.toLowerCase();

  try {
    if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
      const text = await readFileAsText(file);
      return buildRows(parseCsv(text));
    }

    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      const table = await readSheet(file);
      return buildRows(table as unknown[][]);
    }

    return { rows: [], fatalError: '不支持的文件格式，请上传 .xlsx、.xls 或 .csv 文件' };
  } catch (e: any) {
    // .xls（BIFF 老格式）read-excel-file 无法解析，给出可操作的提示
    if (lower.endsWith('.xls')) {
      return {
        rows: [],
        fatalError: '该 .xls 文件无法解析，请在 Excel 中另存为 .xlsx 或 .csv 后重试',
      };
    }
    return { rows: [], fatalError: `文件解析失败：${e?.message || '未知错误'}` };
  }
};

/** 生成导入模板 CSV 内容（带 BOM，Excel 打开不乱码） */
export const buildTemplateCsv = (): string => {
  const header = '姓名,邮箱,手机号（可选）,用户名（可选）';
  const samples = ['张三,zhangsan@example.com,,', '李四,lisi@example.com,13800000000,lisi'];
  return `﻿${[header, ...samples].join('\r\n')}\r\n`;
};
