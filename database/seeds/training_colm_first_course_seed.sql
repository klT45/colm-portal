USE `research_team_portal`;

SET NAMES utf8mb4;

SET @poster_course_id = (
  SELECT `c_id`
  FROM `t_curriculum`
  WHERE `c_name` IN ('第一届 CoLM 陆面模式培训课程', 'CoLM 陆面模式入门训练营')
  ORDER BY (`c_name` = '第一届 CoLM 陆面模式培训课程') DESC, `c_id`
  LIMIT 1
);

INSERT INTO `t_curriculum`
(`c_name`, `c_desc`, `c_delivery_format`, `c_target_audience`, `c_main_content`, `c_learning_tasks`, `c_fee_description`, `c_admission_notice`, `c_start_date`, `c_end_date`, `c_register_start_date`, `c_register_end_date`, `c_local`, `c_online`, `c_number_limit`, `c_teachers`)
SELECT
  '第一届 CoLM 陆面模式培训课程',
  '掌握陆面模拟核心技能，开启地球系统科学之门',
  '理论讲授 + 实践练习（共 6 天）',
  '本科生、研究生、博士后及青年科学家\n对陆面过程模拟感兴趣的科研人员\n希望掌握 CoLM 模型使用与开发的用户',
  '陆面模式基础理论与发展历史\nCoLM 模型结构与运行机制\n模式数据（地形、土壤、水文、植被等）\n辐射、能量、水文与碳循环过程\n模式编译、运行与脚本控制\n单点与区域模拟实践\n模式评估系统（OpenBench）\n陆气耦合技术',
  '暑期学习期间，学员需完成 11 个单元的学习，并完成课后练习。\n其中 6 个单元以讲座形式授予，5 个单元在助教指导下以练习形式完成。',
  '学费：全免\n食宿与交通：自理，学校食堂可以使用微信支付',
  '申请方式：在线填写报名信息\n报名截止：2026 年 7 月 13 日\n录取结果：2026 年 7 月 21 日通过邮件通知',
  '2026-08-17 00:00:00',
  '2026-08-22 23:59:59',
  NULL,
  '2026-07-13 23:59:59',
  '中山大学珠海校区海琴二号楼',
  '0',
  NULL,
  '戴永久、陆星勋、袁华、魏忠旺、张树鹏、魏楠、刘少锋、李璐、李显祥、上官微、张树磊、杨晨等'
WHERE @poster_course_id IS NULL;

SET @poster_course_id = COALESCE(@poster_course_id, LAST_INSERT_ID());

UPDATE `t_curriculum`
SET
  `c_name` = '第一届 CoLM 陆面模式培训课程',
  `c_desc` = '掌握陆面模拟核心技能，开启地球系统科学之门',
  `c_delivery_format` = '理论讲授 + 实践练习（共 6 天）',
  `c_target_audience` = '本科生、研究生、博士后及青年科学家\n对陆面过程模拟感兴趣的科研人员\n希望掌握 CoLM 模型使用与开发的用户',
  `c_main_content` = '陆面模式基础理论与发展历史\nCoLM 模型结构与运行机制\n模式数据（地形、土壤、水文、植被等）\n辐射、能量、水文与碳循环过程\n模式编译、运行与脚本控制\n单点与区域模拟实践\n模式评估系统（OpenBench）\n陆气耦合技术',
  `c_learning_tasks` = '暑期学习期间，学员需完成 11 个单元的学习，并完成课后练习。\n其中 6 个单元以讲座形式授予，5 个单元在助教指导下以练习形式完成。',
  `c_fee_description` = '学费：全免\n食宿与交通：自理，学校食堂可以使用微信支付',
  `c_admission_notice` = '申请方式：在线填写报名信息\n报名截止：2026 年 7 月 13 日\n录取结果：2026 年 7 月 21 日通过邮件通知',
  `c_start_date` = '2026-08-17 00:00:00',
  `c_end_date` = '2026-08-22 23:59:59',
  `c_register_start_date` = NULL,
  `c_register_end_date` = '2026-07-13 23:59:59',
  `c_local` = '中山大学珠海校区海琴二号楼',
  `c_online` = '0',
  `c_number_limit` = NULL,
  `c_teachers` = '戴永久、陆星勋、袁华、魏忠旺、张树鹏、魏楠、刘少锋、李璐、李显祥、上官微、张树磊、杨晨等'
WHERE `c_id` = @poster_course_id;

DELETE FROM `t_curriculum_details`
WHERE `c_id` = @poster_course_id;

INSERT INTO `t_curriculum_details`
(`cd_title`, `cd_teachers`, `cd_local`, `cd_start_time`, `cd_end_time`, `c_id`)
VALUES
('课程介绍、陆面模式背景、运行逻辑、环境准备', NULL, NULL, '2026-08-17 00:00:00', NULL, @poster_course_id),
('模型输入数据、代码编译与运行练习', NULL, NULL, '2026-08-18 00:00:00', NULL, @poster_course_id),
('能量与碳水通量、模式运行实践', NULL, NULL, '2026-08-19 00:00:00', NULL, @poster_course_id),
('水文与植被过程、脚本控制', NULL, NULL, '2026-08-20 00:00:00', NULL, @poster_course_id),
('生物地球化学过程、模式评估', NULL, NULL, '2026-08-21 00:00:00', NULL, @poster_course_id),
('陆气耦合技术、总结与优秀学员颁奖', NULL, NULL, '2026-08-22 00:00:00', NULL, @poster_course_id);

SELECT
  `c_id`,
  `c_name`,
  `c_start_date`,
  `c_end_date`,
  `c_register_end_date`,
  `c_local`,
  `c_delivery_format`,
  `c_teachers`
FROM `t_curriculum`
WHERE `c_id` = @poster_course_id;

SELECT
  `cd_id`,
  `cd_title`,
  `cd_start_time`
FROM `t_curriculum_details`
WHERE `c_id` = @poster_course_id
ORDER BY `cd_start_time`, `cd_id`;
