-- ============================================
-- 数据集管理系统数据库设计 (MySQL 5.7)
-- Dataset Management System Database Schema
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------
-- 1. 数据集表 (datasets)
-- -------------------------------------------
CREATE TABLE datasets (
    id VARCHAR(50) PRIMARY KEY COMMENT '数据集ID',
    name VARCHAR(255) NOT NULL COMMENT '数据集名称',
    description TEXT COMMENT '简短描述',
    long_description TEXT COMMENT '详细描述',
    access_level VARCHAR(20) DEFAULT 'Public' COMMENT '访问级别: Public/Restricted',
    image_url VARCHAR(500) COMMENT '封面图片URL',
    intro_image_url VARCHAR(500) COMMENT '介绍图片URL',
    preview_image_url VARCHAR(500) COMMENT '预览图片URL',
    resolution VARCHAR(100) COMMENT '空间分辨率',
    citation TEXT COMMENT '引用方式',
    download_url VARCHAR(500) COMMENT '数据集整体下载链接',
    visualization_url VARCHAR(500) COMMENT '可视化链接',
    documentation_url VARCHAR(500) COMMENT '文档链接',
    -- 时间与区域
    start_year INT COMMENT '起始年份',
    end_year INT COMMENT '结束年份',
    regions JSON COMMENT '覆盖区域列表: ["全球", "中国"]',
    features JSON COMMENT '数据特点列表: ["高分辨率"]'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据集主表';

-- -------------------------------------------
-- 2. 关键词表 (keywords)
-- -------------------------------------------
CREATE TABLE keywords (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '关键词ID',
    name VARCHAR(100) NOT NULL UNIQUE COMMENT '关键词名称(中文)'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='关键词表';

-- -------------------------------------------
-- 3. 数据集-关键词关联表 (dataset_keywords)
-- -------------------------------------------
CREATE TABLE dataset_keywords (
    dataset_id VARCHAR(50) NOT NULL COMMENT '数据集ID',
    keyword_id INT NOT NULL COMMENT '关键词ID',
    PRIMARY KEY (dataset_id, keyword_id),
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE,
    FOREIGN KEY (keyword_id) REFERENCES keywords(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据集-关键词关联表';

-- -------------------------------------------
-- 4. 变量表 (variables)
-- -------------------------------------------
CREATE TABLE variables (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '变量ID',
    dataset_id VARCHAR(50) NOT NULL COMMENT '数据集ID',
    name VARCHAR(100) NOT NULL COMMENT '变量名称',
    description TEXT COMMENT '变量描述',
    unit VARCHAR(50) COMMENT '单位',
    -- 文件信息（每个变量对应一个nc文件）
    year INT NOT NULL COMMENT '年份',
    filename VARCHAR(255) NOT NULL COMMENT '文件名',
    size BIGINT DEFAULT 0 COMMENT '文件大小(字节)',
    download_url VARCHAR(500) COMMENT '下载URL',
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE,
    UNIQUE KEY uk_dataset_variable_year (dataset_id, name, year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='变量表';

-- ============================================
-- 索引
-- ============================================

CREATE INDEX idx_datasets_access_level ON datasets(access_level);
CREATE INDEX idx_datasets_start_year ON datasets(start_year);
CREATE INDEX idx_datasets_end_year ON datasets(end_year);
CREATE INDEX idx_dataset_keywords_dataset ON dataset_keywords(dataset_id);
CREATE INDEX idx_dataset_keywords_keyword ON dataset_keywords(keyword_id);
CREATE INDEX idx_variables_dataset ON variables(dataset_id);
CREATE INDEX idx_variables_name ON variables(name);
CREATE INDEX idx_variables_year ON variables(year);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- 常用查询示例
-- ============================================

-- 1. 按关键词筛选数据集
-- SELECT d.* FROM datasets d
-- JOIN dataset_keywords dk ON d.id = dk.dataset_id
-- JOIN keywords k ON dk.keyword_id = k.id
-- WHERE k.name = '气候';

-- 2. 获取数据集的所有变量（按年份）
-- SELECT name, description, unit, year, filename, size, download_url
-- FROM variables WHERE dataset_id = 'ds-001' ORDER BY year;

-- 3. 按变量和年份筛选下载
-- SELECT * FROM variables
-- WHERE dataset_id = 'ds-001' AND name = 'SWVL1' AND year = 2000;

-- 4. 统计每个数据集的变量数量
-- SELECT d.id, d.name, COUNT(v.id) as variable_count
-- FROM datasets d
-- LEFT JOIN variables v ON d.id = v.dataset_id
-- GROUP BY d.id, d.name;

-- 5. 从JSON字段中查询覆盖区域（MySQL 5.7）
-- SELECT * FROM datasets WHERE JSON_CONTAINS(regions, '"中国"');

-- 6. 查询特定年份范围的数据集
-- SELECT DISTINCT dataset_id FROM variables WHERE year BETWEEN 2000 AND 2010;
