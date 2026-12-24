import { pinyin } from 'pinyin-pro';

/**
 * 由姓名生成登录凭据。
 *
 * 默认密码规则：姓名拼音 + 123（如「张三」-> zhangsan123）。
 * 姓名本身是弱口令来源，因此这里只用于「首次登录的初始密码」，
 * 用户首次登录后应自行修改。
 */

export const DEFAULT_PASSWORD_SUFFIX = '123';

/** 中文姓名转小写无声调连写拼音；非中文字符按原样保留字母数字部分。 */
export const nameToPinyin = (name: string): string => {
  const trimmed = (name || '').trim();
  if (!trimmed) return '';

  // toneType: 'none' 去声调；type: 'array' 便于连写；nonZh: 'consecutive' 保留非中文字符
  const parts = pinyin(trimmed, {
    toneType: 'none',
    type: 'array',
    nonZh: 'consecutive',
  });

  return (
    parts
      .join('')
      .toLowerCase()
      // 去声调后 ü 仍会保留（如「吕」-> lü、「女」-> nü）。
      // 按中文输入法惯例转写为 v，否则会被后面的过滤直接吃掉一个字母，
      // 让「吕布」变成 lbu 这种缺字母的密码。
      .replace(/ü/g, 'v')
      .replace(/[^a-z0-9]/g, '')
  );
};

/** 默认密码：姓名拼音 + 123。姓名无法转出拼音时返回空串，由调用方判为无效行。 */
export const buildDefaultPassword = (name: string): string => {
  const py = nameToPinyin(name);
  return py ? `${py}${DEFAULT_PASSWORD_SUFFIX}` : '';
};

/**
 * 登录用户名：优先取邮箱前缀（唯一性更可靠），前缀不可用时回退到姓名拼音。
 * 只保留字母数字及 . _ -，并截断到 50 字符以匹配后端 users.username 长度限制。
 */
export const buildUsername = (name: string, email: string): string => {
  const local = (email || '').split('@')[0] || '';
  const fromEmail = local.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const candidate = fromEmail || nameToPinyin(name);
  return candidate.slice(0, 50);
};
