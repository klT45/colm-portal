-- ===============================================
-- Team members seed
-- Public API: /api/team, /api/team/{id}/detail
-- ===============================================

CREATE TABLE IF NOT EXISTS `team_members` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `member_code` VARCHAR(64) NOT NULL,
  `name_cn` VARCHAR(255) NULL,
  `name_en` VARCHAR(255) NOT NULL,
  `role_cn` VARCHAR(255) NULL,
  `role_en` VARCHAR(255) NOT NULL,
  `bio_cn` TEXT NULL,
  `bio_en` TEXT NOT NULL,
  `avatar_url` VARCHAR(512) NOT NULL,
  `profile_url` VARCHAR(512) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_team_members_member_code` (`member_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `team_members`
(`member_code`, `name_cn`, `name_en`, `role_cn`, `role_en`, `bio_cn`, `bio_en`, `avatar_url`, `profile_url`, `sort_order`, `is_deleted`)
VALUES
('t1', '戴永久', 'Yongjiu Dai', '中国科学院院士', 'Member of the Chinese Academy of Sciences', '研究方向：陆面过程建模、陆气相互作用、气候动力学。', 'Research Interests: Land Surface Modeling, Land-Atmosphere Interactions, Climate Dynamics', '/dai1.jpg', 'https://atmos.sysu.edu.cn/teacher/343', 10, 0),
('t2', '上官伟', 'Wei Shangguan', '教授', 'Professor', '研究方向：数字土壤制图与土壤地理、陆面建模、GIS 在大气科学中的应用。', 'Research Interests: Digital soil mapping and soil geography, land surface modeling, GIS applications in atmospheric sciences.', '/02.jpg', 'https://atmos.sysu.edu.cn/teacher/372', 20, 0),
('t3', '袁华', 'Hua Yuan', '副教授', 'Associate Professor', '研究方向：陆面建模、植被冠层建模。', 'Research Interests: Land surface modeling, vegetation canopy modeling.', '/03.jpg', 'https://atmos.sysu.edu.cn/teacher/377', 30, 0),
('t4', '魏忠旺', 'Zhongwang Wei', '教授', 'Professor', '研究方向：综合多学科技术与模型研究陆气水相互作用、海岸带动力过程、同位素水文示踪以及精细尺度热量和水分传输，并探索 AI 在提升陆面过程建模精度与效率中的应用。', 'Research Interests: Integrating multidisciplinary techniques and models to investigate land-atmosphere-water interactions, coastal zone dynamics, isotope hydrologic tracing, and fine-scale heat and water transport, as well as exploring AI applications to improve the accuracy and efficiency of land process modeling.', '/wei.jpg', 'https://atmos.sysu.edu.cn/teacher/2147', 40, 0),
('t5', '李璐', 'Lu Li', '副教授', 'Associate Professor', '研究方向：利用 AI 推进陆面过程模型发展，研发融合物理信息的机器学习方法，改进陆气尺度转换、陆面过程建模与陆面数据同化。', 'Research Interests: Advancing land surface process models with AI; developing physics-informed machine learning; improving land-atmosphere scale transformation, land surface process modeling, and land data assimilation.', '/li.jpg', 'https://atmos.sysu.edu.cn/teacher/3398', 50, 0),
('t6', '张树鹏', 'Shupeng Zhang', '副教授', 'Associate Professor', '研究方向：陆面水文过程、数据同化、偏微分方程数值解法与并行计算。', 'Research Interests: Land surface hydrological processes, data assimilation, numerical solutions of partial differential equations, and parallel computing.', '/zhang.jpg', 'https://atmos.sysu.edu.cn/teacher/378', 60, 0),
('t7', '魏楠', 'Nan Wei', '副教授', 'Associate Professor', '研究方向：陆面过程模拟、陆气相互作用，以及全球变化背景下陆气反馈过程及其成因分析。', 'Research Interests: Land surface process simulation, land-atmosphere interactions, and analyses of land-atmosphere feedbacks under global change and their underlying causes.', '/nan.jpg', 'https://atmos.sysu.edu.cn/teacher/2810', 70, 0),
('t8', '陆星杰', 'Xingjie Lu', '副教授', 'Associate Professor', '研究方向：陆面建模、全球变化与陆地生态系统、生物地球化学循环、植物生理与植物功能性状。', 'Research Interests: Land surface modeling; global change and terrestrial ecosystems; biogeochemical cycles; plant physiology; plant traits.', '/lu.jpg', 'https://atmos.sysu.edu.cn/teacher/1928', 80, 0),
('t9', '张树磊', 'Shulei Zhang', '副教授', 'Associate Professor', '研究方向：陆面水文过程模拟、极端水文气象事件评估，以及气候变化背景下的生态水文响应。', 'Research Interests: Land surface hydrological process simulation, assessment of extreme hydro-meteorological events, and ecohydrological responses to climate change.', '/lei.jpg', 'https://atmos.sysu.edu.cn/teacher/2822', 90, 0),
('t10', '刘少锋', 'Shaofeng Liu', '副教授', 'Associate Professor', '研究方向：陆面过程、陆气相互作用、城市与自然环境模拟，以及湍流边界层。', 'Research Interests: Land surface processes, land-atmosphere interactions, urban and natural environment simulation, and turbulent boundary layers.', '/shao.jpg', 'https://atmos.sysu.edu.cn/teacher/1094', 100, 0),
('t11', '李显祥', 'Xianxiang Li', '副教授', 'Associate Professor', '研究方向：城市气象与气候、边界层气象学、环境流体力学、空气污染及扩散、数值天气预报模型与陆面模型。', 'Research Interests: Urban meteorology and climate, boundary-layer meteorology, environmental fluid mechanics, air pollution and dispersion, numerical weather prediction models, and land surface models.', '/xian.png', 'https://atmos.sysu.edu.cn/teacher/2288', 110, 0),
('t12', '杨晨', 'Chen Yang', '副教授', 'Associate Professor', '研究方向：陆地水循环，重点关注地下水与陆气系统相互作用；地表水与变饱和三维地下水耦合水文建模；综合水文模型与陆面模型耦合；以及混合架构下的大规模并行计算。', 'Research Interests: Terrestrial water cycle with emphasis on groundwater interactions with the land-atmosphere system; surface water-variably saturated 3D groundwater integrated hydrologic modeling; coupling integrated hydrologic models with land surface models; and massively parallel computing on hybrid architectures.', '/yang.jpg', 'https://atmos.sysu.edu.cn/teacher/4048', 120, 0)
ON DUPLICATE KEY UPDATE
  `name_cn` = VALUES(`name_cn`),
  `name_en` = VALUES(`name_en`),
  `role_cn` = VALUES(`role_cn`),
  `role_en` = VALUES(`role_en`),
  `bio_cn` = VALUES(`bio_cn`),
  `bio_en` = VALUES(`bio_en`),
  `avatar_url` = VALUES(`avatar_url`),
  `profile_url` = VALUES(`profile_url`),
  `sort_order` = VALUES(`sort_order`),
  `is_deleted` = VALUES(`is_deleted`);
