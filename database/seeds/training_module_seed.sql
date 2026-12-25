USE `research_team_portal`;

SET NAMES utf8mb4;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS=0;

DELETE cw
FROM `t_curriculum_work` cw
JOIN `t_curriculum` c ON c.`c_id` = cw.`c_id`
WHERE c.`c_name` IN (
  '第一届 CoLM 陆面模式培训课程',
  'CoLM 陆面模式入门训练营',
  '陆气相互作用数据分析工作坊',
  '区域陆面过程模拟高级课程'
);

DELETE cd
FROM `t_curriculum_details` cd
JOIN `t_curriculum` c ON c.`c_id` = cd.`c_id`
WHERE c.`c_name` IN (
  '第一届 CoLM 陆面模式培训课程',
  'CoLM 陆面模式入门训练营',
  '陆气相互作用数据分析工作坊',
  '区域陆面过程模拟高级课程'
);

DELETE FROM `t_curriculum`
WHERE `c_name` IN (
  '第一届 CoLM 陆面模式培训课程',
  'CoLM 陆面模式入门训练营',
  '陆气相互作用数据分析工作坊',
  '区域陆面过程模拟高级课程'
);

INSERT INTO `t_curriculum`
(`c_name`, `c_desc`, `c_delivery_format`, `c_target_audience`, `c_main_content`, `c_learning_tasks`, `c_fee_description`, `c_admission_notice`, `c_start_date`, `c_end_date`, `c_register_start_date`, `c_register_end_date`, `c_local`, `c_online`, `c_number_limit`, `c_teachers`)
VALUES
('第一届 CoLM 陆面模式培训课程',
 '掌握陆面模拟核心技能，开启地球系统科学之门',
 '理论讲授 + 实践练习（共 6 天）',
 '本科生、研究生、博士后及青年科学家\n对陆面过程模拟感兴趣的科研人员\n希望掌握 CoLM 模型使用与开发的用户',
 '陆面模式基础理论与发展历史\nCoLM 模型结构与运行机制\n模式数据（地形、土壤、水文、植被等）\n辐射、能量、水文与碳循环过程\n模式编译、运行与脚本控制\n单点与区域模拟实践\n模式评估系统（OpenBench）\n陆气耦合技术',
 '暑期学习期间，学员需完成 11 个单元的学习，并完成课后练习。\n其中 6 个单元以讲座形式授予，5 个单元在助教指导下以练习形式完成。',
 '学费：全免\n食宿与交通：自理，学校食堂可以使用微信支付',
 '申请方式：在线填写报名信息\n报名截止：2026 年 7 月 13 日\n录取结果：2026 年 7 月 21 日通过邮件通知',
 '2026-08-17 00:00:00', '2026-08-22 23:59:59', NULL, '2026-07-13 23:59:59',
 '中山大学珠海校区海琴二号楼', '0', NULL, '戴永久、陆星勋、袁华、魏忠旺、张树鹏、魏楠、刘少锋、李璐、李显祥、上官微、张树磊、杨晨等');
SET @course_colm = LAST_INSERT_ID();

INSERT INTO `t_curriculum`
(`c_name`, `c_desc`, `c_start_date`, `c_end_date`, `c_register_start_date`, `c_register_end_date`, `c_local`, `c_online`, `c_number_limit`, `c_teachers`)
VALUES
('陆气相互作用数据分析工作坊',
 '围绕再分析资料、站点观测和 NetCDF 数据处理展开，包含 Python/NCL 常用分析流程和结果可视化。',
 '2026-09-05 09:30:00', '2026-09-06 17:00:00', '2026-08-01 09:00:00', '2026-08-28 18:00:00',
 '线上会议室', '1', 80, '研究组数据分析方向教师');
SET @course_data = LAST_INSERT_ID();

INSERT INTO `t_curriculum`
(`c_name`, `c_desc`, `c_start_date`, `c_end_date`, `c_register_start_date`, `c_register_end_date`, `c_local`, `c_online`, `c_number_limit`, `c_teachers`)
VALUES
('区域陆面过程模拟高级课程',
 '面向具备模式基础的用户，讲解区域试验设计、参数敏感性分析、评估指标和不确定性诊断。',
 '2026-10-16 09:00:00', '2026-10-18 17:30:00', '2026-09-01 09:00:00', '2026-10-06 18:00:00',
 '中山大学珠海校区 + 线上同步', '1', 50, '陆面过程与陆气相互作用研究组');
SET @course_advanced = LAST_INSERT_ID();

INSERT INTO `t_curriculum_details`
(`cd_title`, `cd_teachers`, `cd_local`, `cd_start_time`, `cd_end_time`, `c_id`)
VALUES
('课程介绍、陆面模式背景、运行逻辑、环境准备', NULL, NULL, '2026-08-17 00:00:00', NULL, @course_colm),
('模型输入数据、代码编译与运行练习', NULL, NULL, '2026-08-18 00:00:00', NULL, @course_colm),
('能量与碳水通量、模式运行实践', NULL, NULL, '2026-08-19 00:00:00', NULL, @course_colm),
('水文与植被过程、脚本控制', NULL, NULL, '2026-08-20 00:00:00', NULL, @course_colm),
('生物地球化学过程、模式评估', NULL, NULL, '2026-08-21 00:00:00', NULL, @course_colm),
('陆气耦合技术、总结与优秀学员颁奖', NULL, NULL, '2026-08-22 00:00:00', NULL, @course_colm),

('NetCDF 数据结构与命令行检查', '研究组数据分析方向教师', '线上会议室', '2026-09-05 09:30:00', '2026-09-05 12:00:00', @course_data),
('Python/NCL 批处理与质量控制', '研究组数据分析方向教师', '线上会议室', '2026-09-05 14:00:00', '2026-09-05 17:00:00', @course_data),
('陆气变量诊断图制作', '研究组数据分析方向教师', '线上会议室', '2026-09-06 09:30:00', '2026-09-06 17:00:00', @course_data),

('区域模拟试验设计', '陆面过程与陆气相互作用研究组', '海琴四号楼 A303', '2026-10-16 09:00:00', '2026-10-16 17:30:00', @course_advanced),
('参数敏感性与不确定性诊断', '陆面过程与陆气相互作用研究组', '海琴四号楼 A303', '2026-10-17 09:00:00', '2026-10-17 17:30:00', @course_advanced),
('评估指标、论文图表与案例讨论', '陆面过程与陆气相互作用研究组', '线上同步', '2026-10-18 09:00:00', '2026-10-18 17:30:00', @course_advanced);

INSERT INTO `t_curriculum_work`
(`c_id`, `r_id`, `cf_path`, `cf_upload_time`)
VALUES
(@course_colm, NULL, '陆面模式用户手册.pdf', '2026-07-08 10:00:00'),
(@course_colm, NULL, '陆面模式技术文档.pdf', '2026-07-08 10:10:00'),
(@course_colm, NULL, 'LSM04-陆面模式运行基本概念及CoLM介绍.pdf', '2026-07-08 10:20:00'),
(@course_data, NULL, 'data/wendang/NCL/Slides/netCDF.pdf', '2026-08-01 09:30:00'),
(@course_data, NULL, 'data/wendang/NCL/Linux/Linux_Commands_Editors_Shell.pdf', '2026-08-01 09:40:00'),
(@course_data, NULL, 'data/dataset/landbench/0/soil_water_capacity.nc', '2026-08-01 09:50:00'),
(@course_advanced, NULL, 'data/model/colm2014_quickstart.pdf', '2026-09-01 10:00:00'),
(@course_advanced, NULL, 'data/dataset/landbench/0/dem.nc', '2026-09-01 10:10:00');

SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
