USE `research_team_portal`;

SET NAMES utf8mb4;

SET @schema_name = DATABASE();

-- 已有字段说明：
-- 1. 活动/课程摘要：t_curriculum.c_desc
-- 2. 活动时间、报名时间、地点、形式、人数限制：t_curriculum 中现有结构化字段
-- 3. 课程安排：t_curriculum_details
-- 4. 授课教师：t_curriculum.c_teachers、t_curriculum_details.cd_teachers
-- 本脚本补充海报详情与授课形式字段。

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_delivery_format') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_delivery_format` VARCHAR(200) COLLATE utf8_unicode_ci NULL COMMENT ''授课形式'' AFTER `c_desc`',
  'SELECT ''c_delivery_format exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_target_audience') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_target_audience` TEXT COLLATE utf8_unicode_ci NULL COMMENT ''招生对象'' AFTER `c_delivery_format`',
  'SELECT ''c_target_audience exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_main_content') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_main_content` TEXT COLLATE utf8_unicode_ci NULL COMMENT ''课程主要内容'' AFTER `c_target_audience`',
  'SELECT ''c_main_content exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_learning_tasks') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_learning_tasks` TEXT COLLATE utf8_unicode_ci NULL COMMENT ''学习任务'' AFTER `c_main_content`',
  'SELECT ''c_learning_tasks exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_fee_description') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_fee_description` TEXT COLLATE utf8_unicode_ci NULL COMMENT ''费用说明'' AFTER `c_learning_tasks`',
  'SELECT ''c_fee_description exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_curriculum'
     AND COLUMN_NAME = 'c_admission_notice') = 0,
  'ALTER TABLE `t_curriculum` ADD COLUMN `c_admission_notice` TEXT COLLATE utf8_unicode_ci NULL COMMENT ''申请与录取说明'' AFTER `c_fee_description`',
  'SELECT ''c_admission_notice exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = @schema_name
  AND TABLE_NAME = 't_curriculum'
  AND COLUMN_NAME IN (
    'c_delivery_format',
    'c_target_audience',
    'c_main_content',
    'c_learning_tasks',
    'c_fee_description',
    'c_admission_notice'
  )
ORDER BY ORDINAL_POSITION;
