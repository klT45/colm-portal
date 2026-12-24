-- ===============================================
-- 先删除已有表（注意顺序：先删子表再删父表）
-- ===============================================
DROP TABLE IF EXISTS `model_file`;
DROP TABLE IF EXISTS `model`;

-- ===============================================
-- 模式表 (Models Table)
-- ===============================================
CREATE TABLE `model` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `name` VARCHAR(200) NOT NULL COMMENT '模式名称',
    `full_name` VARCHAR(500) DEFAULT NULL COMMENT '模式全称',
    `description` TEXT DEFAULT NULL COMMENT '模式描述',
    `version` VARCHAR(50) DEFAULT NULL COMMENT '版本号',
    `cover_image_url` VARCHAR(500) DEFAULT NULL COMMENT '封面图片URL',
    `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_is_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模式表';

-- ===============================================
-- 模式文件表 (Model Files Table)
-- ===============================================
CREATE TABLE `model_file` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `model_id` INT NOT NULL COMMENT '所属模式ID',
    `file_name` VARCHAR(300) NOT NULL COMMENT '文件显示名称',
    `file_type` ENUM('DOCUMENT', 'SOURCE_CODE', 'DATA') NOT NULL COMMENT '文件类型：文档/源代码/数据',
    `file_url` VARCHAR(500) NOT NULL COMMENT '文件路径（相对于data/model/目录）',
    `description` TEXT DEFAULT NULL COMMENT '文件说明',
    `access_level` VARCHAR(20) DEFAULT 'PUBLIC' COMMENT '访问级别: PUBLIC/RESTRICTED',
    `sort_order` INT DEFAULT 0 COMMENT '排序',
    `parent_id` INT DEFAULT NULL COMMENT '父级文件ID，用于构建目录树',
    `is_directory` TINYINT(1) DEFAULT 0 COMMENT '是否为目录（目录不提供下载）',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_model_id` (`model_id`),
    KEY `idx_file_type` (`file_type`),
    KEY `idx_parent_id` (`parent_id`),
    CONSTRAINT `fk_model_file_model` FOREIGN KEY (`model_id`) REFERENCES `model` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_model_file_parent` FOREIGN KEY (`parent_id`) REFERENCES `model_file`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模式文件表';

-- ===============================================
-- 初始化模式数据
-- ===============================================

-- 1. CoLM 2014
INSERT INTO `model` (`name`, `full_name`, `description`, `version`, `cover_image_url`) VALUES
('CoLM 2014', 'The Common Land Model (CoLM) 2014 Version',
 'The Common Land Model (CoLM) 2014 version is a state-of-the-art land surface model developed for climate and environmental research. It simulates biophysical, biogeochemical, and biogeographic processes at the land surface, and can be coupled with atmospheric models for regional and global studies. This version includes improvements in soil hydrology, vegetation dynamics, and snow processes compared to earlier releases.',
 '2014', '/images/model-colm2014.jpg');

SET @colm2014_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
-- Documents
(@colm2014_id, 'CoLM 2014 Quickstart Guide (PDF)', 'DOCUMENT', 'colm2014_quickstart.pdf', 'Quickstart guide and user manual for CoLM 2014', 'PUBLIC', 1, NULL, 0),
-- Source Code
(@colm2014_id, 'CoLM 2014 Source Code (without CaMa-Flood)', 'SOURCE_CODE', 'colm2014_src.tar.gz', 'CoLM 2014 version source code without the CaMa-Flood river routing model', 'PUBLIC', 1, NULL, 0),
(@colm2014_id, 'CoLM 2014 Source Code (with CaMa-Flood)', 'SOURCE_CODE', 'colm2014_cama.tar.gz', 'CoLM 2014 version source code with CaMa-Flood river routing model. Please contact CaMa-Flood developer (Dai Yamazaki, JAMSTEC — Japan Agency for Marine-Earth Science and Technology, d-yamazaki@jamstec.go.jp) for authorization. The CaMa-Flood modularizer does not permit redistribution.', 'RESTRICTED', 2, NULL, 0);

-- Data: Atmospheric Forcing — CRUNCEP (directory tree)
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Atmospheric Forcing — CRUNCEP', 'DATA', '', 'CRUNCEP V7 atmospheric forcing data at 0.5-degree resolution. Contains ESMF mesh file, domain file, and 6-hourly Precip/Solar/TPHWL subdirectories organized by year-month.', 'PUBLIC', 1, NULL, 1);
SET @cruncep_id = LAST_INSERT_ID();

-- Data: Atmospheric Forcing — GSWP3 (directory tree)
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Atmospheric Forcing — GSWP3', 'DATA', '', 'GSWP3 atmospheric forcing data at 0.5-degree resolution. Structure mirrors CRUNCEP with ESMF mesh, domain file, and 6-hourly subdirectories.', 'PUBLIC', 2, NULL, 1);
SET @gswp3_id = LAST_INSERT_ID();

-- Data: Atmospheric Forcing — QIAN (directory tree)
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Atmospheric Forcing — QIAN', 'DATA', '', 'QIAN atmospheric forcing data at 0.5-degree resolution. Structure mirrors CRUNCEP with ESMF mesh, domain file, and 6-hourly subdirectories.', 'PUBLIC', 3, NULL, 1);
SET @qian_id = LAST_INSERT_ID();

-- Data: Flat files + Land Surface Data directory
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'CoLM Raw Data for Land Surface Data Production', 'DATA', 'CoLM_raw_data', 'CoLM原始数据 — raw data used for producing land surface datasets', 'PUBLIC', 4, NULL, 0),
(@colm2014_id, 'CaMa-Flood Data', 'DATA', 'cama-data.tar.gz', 'CaMa-Flood river routing model data. Please contact CaMa-Flood developer (Dai Yamazaki, JAMSTEC — Japan Agency for Marine-Earth Science and Technology, d-yamazaki@jamstec.go.jp) for authorization. The CaMa-Flood data does not permit redistribution.', 'RESTRICTED', 5, NULL, 0);

-- ===============================================
-- CRUNCEP 子树：直接文件 + Precip6Hrly / Solar6Hrly / TPHWL6Hrly
-- 文件名含年份月份，无需按年建子目录
-- ===============================================

-- CRUNCEP 直接文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.cruncep.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'DATA', 'CRUNCEP/clmforc.cruncep.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'ESMF mesh file for CRUNCEP V7 0.5-degree grid', 'PUBLIC', 1, @cruncep_id, 0),
(@colm2014_id, 'domain.lnd.360x720_cruncep.130305.nc', 'DATA', 'CRUNCEP/domain.lnd.360x720_cruncep.130305.nc', 'Domain file for CRUNCEP 360×720 grid', 'PUBLIC', 2, @cruncep_id, 0);

-- CRUNCEP / Precip6Hrly（文件直接放在此目录下，年份月份在文件名中）
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Precip6Hrly', 'DATA', '', '6-hourly precipitation data (Prec.YYYY-MM)', 'PUBLIC', 3, @cruncep_id, 1);
SET @cruncep_precip_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.cruncep.V7.c2016.0.5d.Prec.1901-01.nc', 'DATA', 'CRUNCEP/Precip6Hrly/clmforc.cruncep.V7.c2016.0.5d.Prec.1901-01.nc', 'Precip6Hrly — January 1901', 'PUBLIC', 1, @cruncep_precip_id, 0),
(@colm2014_id, 'clmforc.cruncep.V7.c2016.0.5d.Prec.1901-02.nc', 'DATA', 'CRUNCEP/Precip6Hrly/clmforc.cruncep.V7.c2016.0.5d.Prec.1901-02.nc', 'Precip6Hrly — February 1901', 'PUBLIC', 2, @cruncep_precip_id, 0);
-- TODO: 按年份月份继续添加 Precip6Hrly 文件 (e.g. Prec.1901-03.nc, Prec.1901-04.nc, ...)

-- CRUNCEP / Solar6Hrly（文件直接放在此目录下，年份月份在文件名中）
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Solar6Hrly', 'DATA', '', '6-hourly solar radiation data (Solr.YYYY-MM)', 'PUBLIC', 4, @cruncep_id, 1);
SET @cruncep_solar_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.cruncep.V7.c2016.0.5d.Solr.1901-01.nc', 'DATA', 'CRUNCEP/Solar6Hrly/clmforc.cruncep.V7.c2016.0.5d.Solr.1901-01.nc', 'Solar6Hrly — January 1901', 'PUBLIC', 1, @cruncep_solar_id, 0),
(@colm2014_id, 'clmforc.cruncep.V7.c2016.0.5d.Solr.1901-02.nc', 'DATA', 'CRUNCEP/Solar6Hrly/clmforc.cruncep.V7.c2016.0.5d.Solr.1901-02.nc', 'Solar6Hrly — February 1901', 'PUBLIC', 2, @cruncep_solar_id, 0);
-- TODO: 按年份月份继续添加 Solar6Hrly 文件 (e.g. Solr.1901-03.nc, Solr.1901-04.nc, ...)

-- CRUNCEP / TPHWL6Hrly（文件直接放在此目录下，年份月份在文件名中）
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'TPHWL6Hrly', 'DATA', '', '6-hourly TPHWL (Temperature, Pressure, Humidity, Wind, Longwave) data (TPQWL.YYYY-MM)', 'PUBLIC', 5, @cruncep_id, 1);
SET @cruncep_tphwl_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.cruncep.V7.c2016.0.5d.TPQWL.1901-01.nc', 'DATA', 'CRUNCEP/TPHWL6Hrly/clmforc.cruncep.V7.c2016.0.5d.TPQWL.1901-01.nc', 'TPHWL6Hrly — January 1901', 'PUBLIC', 1, @cruncep_tphwl_id, 0);
-- TODO: 按年份月份继续添加 TPHWL6Hrly 文件 (e.g. TPQWL.1901-02.nc, TPQWL.1901-03.nc, ...)

-- ===============================================
-- GSWP3 子树（与 CRUNCEP 结构一致，待补充实际文件）
-- ===============================================

-- GSWP3 直接文件 — TODO: 替换为实际文件名
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.gswp3.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'DATA', 'GSWP3/clmforc.gswp3.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'ESMF mesh file for GSWP3 0.5-degree grid — TODO: 确认实际文件名', 'PUBLIC', 1, @gswp3_id, 0),
(@colm2014_id, 'domain.lnd.360x720_gswp3.130305.nc', 'DATA', 'GSWP3/domain.lnd.360x720_gswp3.130305.nc', 'Domain file for GSWP3 360×720 grid — TODO: 确认实际文件名', 'PUBLIC', 2, @gswp3_id, 0);

-- GSWP3 / Precip6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Precip6Hrly', 'DATA', '', '6-hourly precipitation data — TODO: 补充实际文件', 'PUBLIC', 3, @gswp3_id, 1);

-- GSWP3 / Solar6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Solar6Hrly', 'DATA', '', '6-hourly solar radiation data — TODO: 补充实际文件', 'PUBLIC', 4, @gswp3_id, 1);

-- GSWP3 / TPHWL6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'TPHWL6Hrly', 'DATA', '', '6-hourly TPHWL data — TODO: 补充实际文件', 'PUBLIC', 5, @gswp3_id, 1);

-- ===============================================
-- QIAN 子树（与 CRUNCEP 结构一致，待补充实际文件）
-- ===============================================

-- QIAN 直接文件 — TODO: 替换为实际文件名
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'clmforc.qian.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'DATA', 'QIAN/clmforc.qian.V7.cdf5.c2016.0.5d.ESMFmesh_c210330.nc', 'ESMF mesh file for QIAN 0.5-degree grid — TODO: 确认实际文件名', 'PUBLIC', 1, @qian_id, 0),
(@colm2014_id, 'domain.lnd.360x720_qian.130305.nc', 'DATA', 'QIAN/domain.lnd.360x720_qian.130305.nc', 'Domain file for QIAN 360×720 grid — TODO: 确认实际文件名', 'PUBLIC', 2, @qian_id, 0);

-- QIAN / Precip6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Precip6Hrly', 'DATA', '', '6-hourly precipitation data — TODO: 补充实际文件', 'PUBLIC', 3, @qian_id, 1);

-- QIAN / Solar6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'Solar6Hrly', 'DATA', '', '6-hourly solar radiation data — TODO: 补充实际文件', 'PUBLIC', 4, @qian_id, 1);

-- QIAN / TPHWL6Hrly — TODO: 补充实际 .nc 文件
INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`, `parent_id`, `is_directory`) VALUES
(@colm2014_id, 'TPHWL6Hrly', 'DATA', '', '6-hourly TPHWL data — TODO: 补充实际文件', 'PUBLIC', 5, @qian_id, 1);

-- 2. CoLM 2005
INSERT INTO `model` (`name`, `full_name`, `description`, `version`, `cover_image_url`) VALUES
('CoLM 2005', 'The Common Land Model (CoLM) 2005 Version',
 'The Common Land Model (CoLM) 2005 version is an earlier release of the land surface model. It provides fundamental land surface process simulations including energy, water, and carbon fluxes. This version includes both serial and parallel (MPI) implementations and has been widely used in climate modeling and land-atmosphere interaction studies.',
 '2005', '/images/model-colm2005.jpg');

SET @colm2005_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`) VALUES
-- Documents
(@colm2005_id, 'CoLM 2005 Documentation Package', 'DOCUMENT', 'CoLM_doc.tar.gz', 'Complete documentation package for CoLM 2005', 'PUBLIC', 1),
(@colm2005_id, 'CoLM Technical Guide (PDF)', 'DOCUMENT', 'colm_technical_guide.pdf', 'Technical reference guide covering model physics, parameterizations, and numerical schemes', 'PUBLIC', 2),
-- Source Code
(@colm2005_id, 'CoLM 2005 Source Code (Serial Version)', 'SOURCE_CODE', 'CoLM_src.tar.gz', 'Serial (single-processor) version of CoLM 2005 source code', 'PUBLIC', 1),
(@colm2005_id, 'CoLM 2005 Source Code (Parallel MPI Version)', 'SOURCE_CODE', 'CoLM_src_mpi_121206.tar.gz', 'Parallel (MPI) version of CoLM 2005 source code for multi-processor systems', 'PUBLIC', 2),
-- Data
(@colm2005_id, 'CoLM 2005 Model Data', 'DATA', 'CoLM_data.tar.gz', 'Required input data for running CoLM 2005 simulations', 'PUBLIC', 1);

-- 3. IAP94
INSERT INTO `model` (`name`, `full_name`, `description`, `version`, `cover_image_url`) VALUES
('IAP94', 'Institute of Atmospheric Physics Land Surface Model (IAP94) 1994 Version',
 'The IAP94 Land Surface Model was developed at the Institute of Atmospheric Physics (IAP), Chinese Academy of Sciences in 1994. It is one of the early land surface parameterization schemes designed for coupling with atmospheric general circulation models. The model simulates energy, momentum, water, and CO2 exchanges between the land surface and the atmosphere.',
 '1994', '/images/model-iap94.jpg');

SET @iap94_id = LAST_INSERT_ID();

INSERT INTO `model_file` (`model_id`, `file_name`, `file_type`, `file_url`, `description`, `access_level`, `sort_order`) VALUES
-- Documents
(@iap94_id, 'IAP94 Documentation Package', 'DOCUMENT', 'IAP94_doc.tar.gz', 'Complete documentation package for IAP94 land surface model', 'PUBLIC', 1),
(@iap94_id, 'IAP94 Documentation (Chinese)', 'DOCUMENT', 'IAP94_documentation_chinese', 'IAP94模式中文说明文档', 'PUBLIC', 2),
-- Source Code
(@iap94_id, 'IAP94 Source Code', 'SOURCE_CODE', 'IAP94_src.tar.gz', 'Full source code of the IAP94 land surface model', 'PUBLIC', 1),
-- Data
(@iap94_id, 'IAP94 Model Data', 'DATA', 'IAP94_data.tar.gz', 'Required input data for running IAP94 simulations', 'PUBLIC', 1);
