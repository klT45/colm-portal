-- ===============================================
-- 文档资料管理表
-- ===============================================

-- 文档资料类型表
CREATE TABLE IF NOT EXISTS `doc_type` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `type_name` VARCHAR(100) NOT NULL COMMENT '类型名称',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_type_name` (`type_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文档资料类型表';

-- 文档资料表
CREATE TABLE IF NOT EXISTS `doc` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `doc_name` VARCHAR(255) NOT NULL COMMENT '资料名称',
    `download_url` VARCHAR(500) NOT NULL COMMENT '下载地址',
    `file_type` VARCHAR(50) NOT NULL COMMENT '文件类型',
    `type_id` INT NOT NULL COMMENT '文档类型ID',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '逻辑删除字段: 0-未删除, 1-已删除',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_type_id` (`type_id`),
    KEY `idx_is_deleted` (`is_deleted`),
    CONSTRAINT `fk_doc_type` FOREIGN KEY (`type_id`) REFERENCES `doc_type`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文档资料表';

-- ===============================================
-- 软件表
-- ===============================================
CREATE TABLE IF NOT EXISTS `software` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `software_name` VARCHAR(255) NOT NULL COMMENT '软件名称',
    `download_url` VARCHAR(500) NOT NULL COMMENT '下载地址',
    `description` VARCHAR(500) DEFAULT NULL COMMENT '软件介绍',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='软件表';

-- ===============================================
-- 初始化文档类型数据
-- ===============================================
INSERT INTO `doc_type` (`type_name`) VALUES
    ('atmosphy'),
    ('NCL');

-- ===============================================
-- 初始化文档资料数据
-- ===============================================
INSERT INTO `doc` (`doc_name`, `download_url`, `file_type`, `type_id`, `update_time`) VALUES
-- atmosphy 类
('尺度分析与基本方程组的简化20121216', 'data/wendang/atmosphy/尺度分析与基本方程组的简化20121216.pdf', 'pdf', 1, '2012-12-16 00:00:00'),
('大气运动基本方程组20121216', 'data/wendang/atmosphy/大气运动基本方程组20121216.pdf', 'pdf', 1, '2012-12-16 00:00:00'),
('流定理与涡度方程', 'data/wendang/atmosphy/流定理与涡度方程.pdf', 'pdf', 1, '2012-12-16 00:00:00'),
('自由大气中的平衡流场20121216', 'data/wendang/atmosphy/自由大气中的平衡流场20121216.pdf', 'pdf', 1, '2012-12-16 00:00:00'),
-- NCL 类（Linux）
('Linux_Commands_Editors_Shell', 'data/wendang/NCL/Linux/Linux_Commands_Editors_Shell.pdf', 'pdf', 2, '2014-09-07 00:00:00'),
('The_Official_Ubuntu_Book_6th_Edition', 'data/wendang/NCL/Linux/The_Official_Ubuntu_Book_6th_Edition.pdf', 'pdf', 2, '2014-09-07 00:00:00'),
('TLCL-09.12', 'data/wendang/NCL/Linux/TLCL-09.12.pdf', 'pdf', 2, '2014-09-07 00:00:00'),
-- NCL 类（Slides）
('beta_Server', 'data/wendang/NCL/Slides/beta_Server.pdf', 'pdf', 2, '2015-09-14 00:00:00'),
('GRIB', 'data/wendang/NCL/Slides/GRIB.pdf', 'pdf', 2, '2013-12-12 00:00:00'),
('Introduction', 'data/wendang/NCL/Slides/Introduction.pdf', 'pdf', 2, '2015-09-14 00:00:00'),
('Introduction_Linux', 'data/wendang/NCL/Slides/Introduction_Linux.pdf', 'pdf', 2, '2015-09-14 00:00:00'),
('netCDF', 'data/wendang/NCL/Slides/netCDF.pdf', 'pdf', 2, '2015-09-14 00:00:00'),
-- NCL 类（Workshop_Slides）
('Data_Processing', 'data/wendang/NCL/Workshop_Slides/Data_Processing.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('Grib_Hdf_Wrf', 'data/wendang/NCL/Workshop_Slides/Grib_Hdf_Wrf.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('Language_Basics', 'data/wendang/NCL/Workshop_Slides/Language_Basics.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('NCL_FileIO', 'data/wendang/NCL/Workshop_Slides/NCL_FileIO.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('NCL_Graphics', 'data/wendang/NCL/Workshop_Slides/NCL_Graphics.pptx', 'pptx', 2, '2015-12-29 00:00:00'),
('NCL_Overview', 'data/wendang/NCL/Workshop_Slides/NCL_Overview.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('NCO', 'data/wendang/NCL/Workshop_Slides/NCO.ppt', 'ppt', 2, '2015-12-29 00:00:00'),
('Website_Tour', 'data/wendang/NCL/Workshop_Slides/Website_Tour.ppt', 'ppt', 2, '2015-12-29 00:00:00');

-- ===============================================
-- 初始化软件数据
-- ===============================================
INSERT INTO `software` (`software_name`, `download_url`) VALUES
('Xming-6-9-0-31-setup.exe', 'data/software/Xming-6-9-0-31-setup.exe'),
('winscp575setup.exe', 'data/software/winscp575setup.exe'),
('putty-0.65-installer.exe', 'data/software/putty-0.65-installer.exe'),
('ncl_ncarg-6.2.1.MacOS_10.9_64bit_nodap_gcc481.tar.gz', 'data/software/ncl_ncarg-6.2.1.MacOS_10.9_64bit_nodap_gcc481.tar.gz'),
('ncl_ncarg-6.2.1.Linux_Debian7.6_x86_64_nodap_gcc472.tar.gz', 'data/software/ncl_ncarg-6.2.1.Linux_Debian7.6_x86_64_nodap_gcc472.tar.gz');
