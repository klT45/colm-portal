/**
 * 数据集文件扫描入库脚本
 * 扫描 dataset/{dataset_name}/{year}/{variable}.nc 文件，生成 SQL 插入语句
 */

const fs = require('fs');
const path = require('path');

const DATASET_DIR = path.join(__dirname, '..', '..', 'research-team-portal', 'dataset');
const OUTPUT_FILE = path.join(__dirname, 'import_landbench.sql');

// 解析文件路径，提取 dataset_name, year, variable_name
function parseFilePath(filePath) {
  const relativePath = filePath.replace(DATASET_DIR + path.sep, '');
  const parts = relativePath.split(path.sep);
  // expected: ['landbench', '2018', 'variable.nc']
  if (parts.length !== 3) return null;

  const [datasetName, yearStr, filename] = parts;
  const year = parseInt(yearStr);
  const variableName = filename.replace('.nc', '');

  return { datasetName, year, variableName, filename };
}

// 收集所有文件
function scanDirectory() {
  const files = [];

  function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.nc')) {
        const parsed = parseFilePath(fullPath);
        if (parsed) {
          files.push(parsed);
        }
      }
    }
  }

  walkDir(DATASET_DIR);
  return files;
}

// 生成 SQL
function generateSQL(files) {
  const lines = [];
  lines.push('-- ============================================');
  lines.push('-- landbench 数据集导入 SQL');
  lines.push(`-- 生成时间: ${new Date().toISOString()}`);
  lines.push('-- ============================================');
  lines.push('');
  lines.push('SET NAMES utf8mb4;');
  lines.push('SET FOREIGN_KEY_CHECKS = 0;');
  lines.push('');

  // 按 dataset 分组
  const datasets = {};
  for (const file of files) {
    if (!datasets[file.datasetName]) {
      datasets[file.datasetName] = [];
    }
    datasets[file.datasetName].push(file);
  }

  // 插入数据集
  lines.push('-- 插入数据集记录');
  for (const [datasetName, datasetFiles] of Object.entries(datasets)) {
    const years = datasetFiles.map(f => f.year).filter(y => y !== 0);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const variables = [...new Set(datasetFiles.map(f => f.variableName))];

    lines.push(`INSERT INTO datasets (id, name, start_year, end_year) VALUES`);
    lines.push(`    ('${datasetName}', '${datasetName}', ${minYear}, ${maxYear});`);
    lines.push('');
  }

  // 插入变量
  lines.push('-- 插入变量记录');
  lines.push('INSERT INTO variables (dataset_id, name, year, filename, download_url) VALUES');

  const insertValues = [];
  for (const [datasetName, datasetFiles] of Object.entries(datasets)) {
    for (const file of datasetFiles) {
      const url = `/dataset/${datasetName}/${file.year}/${file.filename}`;
      insertValues.push(
        `    ('${datasetName}', '${file.variableName}', ${file.year}, '${file.filename}', '${url}')`
      );
    }
  }

  lines.push(insertValues.join(',\n') + ';');
  lines.push('');
  lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  lines.push('');
  lines.push('-- ============================================');
  lines.push('-- 导入完成');
  lines.push('-- ============================================');

  return lines.join('\n');
}

// 主函数
function main() {
  console.log('开始扫描数据集文件...');
  console.log(`扫描目录: ${DATASET_DIR}`);

  const files = scanDirectory();
  console.log(`扫描到 ${files.length} 个 nc 文件`);

  if (files.length === 0) {
    console.log('未找到任何文件，请检查目录结构是否正确');
    return;
  }

  // 按年份排序（方便查看）
  files.sort((a, b) => {
    if (a.datasetName !== b.datasetName) return a.datasetName.localeCompare(b.datasetName);
    return a.year - b.year;
  });

  const sql = generateSQL(files);

  fs.writeFileSync(OUTPUT_FILE, sql, 'utf8');
  console.log(`SQL 已生成: ${OUTPUT_FILE}`);

  // 统计信息
  const datasets = {};
  for (const file of files) {
    if (!datasets[file.datasetName]) {
      datasets[file.datasetName] = { count: 0, years: new Set(), variables: new Set() };
    }
    datasets[file.datasetName].count++;
    datasets[file.datasetName].years.add(file.year);
    datasets[file.datasetName].variables.add(file.variableName);
  }

  console.log('\n统计信息:');
  for (const [name, info] of Object.entries(datasets)) {
    console.log(`  ${name}:`);
    console.log(`    - 文件数: ${info.count}`);
    console.log(`    - 年份数: ${info.years.size} (${Math.min(...info.years)}-${Math.max(...info.years)}${info.years.has(0) ? ', 含常量(0)' : ''})`);
    console.log(`    - 变量数: ${info.variables.size}`);
  }
}

main();
