-- ===============================================
-- 科研项目表 (Research Projects Table)
-- ===============================================
CREATE TABLE IF NOT EXISTS `research_project` (
    `id` INT NOT NULL AUTO_INCREMENT COMMENT '主键ID',
    `project_name` VARCHAR(500) NOT NULL COMMENT '项目名称',
    `role` VARCHAR(50) NOT NULL COMMENT '角色: 首席研究员/PI/联合首席研究员',
    `funding_agency` VARCHAR(200) DEFAULT NULL COMMENT '资助机构',
    `start_year` INT NOT NULL COMMENT '开始年份',
    `end_year` INT DEFAULT NULL COMMENT '结束年份',
    `description` TEXT DEFAULT NULL COMMENT '项目描述',
    `is_deleted` TINYINT(1) DEFAULT 0 COMMENT '逻辑删除字段: 0-未删除, 1-已删除',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_is_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科研项目表';

-- ===============================================
-- 初始化科研项目数据
-- ===============================================
INSERT INTO `research_project` (`project_name`, `role`, `funding_agency`, `start_year`, `end_year`, `description`) VALUES
('高分辨率地表模型开发与应用', '首席研究员', '国家重点研发项目', 2017, 2022, NULL),
('超分辨率地表水文模型开发', 'PI', 'NSFC总计划', 2018, 2022, NULL),
('改进地表建模中土壤水流数值模拟的研究', 'PI', 'NSFC青年科学基金会', 2017, 2019, NULL),
('全球岩石深度估计及其在地表模型中的应用', 'PI', '国家岩石中心综合项目', 2016, 2019, NULL),
('开发三维树冠辐射传输模型及其在地表建模中的应用', 'PI', 'NSFC青年科学基金会', 2015, 2017, NULL),
('利用土壤转移函数开发中国土壤水力参数数据集进行地表建模', 'PI', 'NSFC青年科学基金会', 2013, 2015, NULL),
('GRAPES中土地日期同化系统的发展', 'PI', '中国气象局（CMA）', 2012, 2014, '用于公共部门气象学专门研究'),
('北京-天津-河北大都市区高影响天气预报技术', 'PI', '国家重点技术研发项目', 2009, 2012, NULL),
('GRAPES中共同土地模型耦合', 'PI', '中国气象局（CMA）', 2008, 2012, NULL),
('中国大气强迫数据开发用于地表模型', 'PI', '国家自然科学基金会（NSFC）', 2009, 2011, NULL),
('由模型参数、数值方案和参数化误差引起的土地建模不确定性', 'PI', '国家自然科学基金会（NSFC）', 2008, 2010, NULL),
('全球生物地球化学模型及其元素循环过程的研究', '联合首席研究员', '973项目', 2010, 2014, NULL),
('地表建模与同化系统研究', '联合首席研究员', '863项目', 2009, 2012, NULL);
