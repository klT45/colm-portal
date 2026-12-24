USE `research_team_portal`;

SET NAMES utf8mb4;

SET @schema_name = DATABASE();

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND COLUMN_NAME = 'r_user_id') = 0,
  'ALTER TABLE `t_register_info` ADD COLUMN `r_user_id` bigint(20) DEFAULT NULL COMMENT ''报名账号ID'' AFTER `r_id`',
  'SELECT ''r_user_id exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND COLUMN_NAME = 'r_affiliation') = 0,
  'ALTER TABLE `t_register_info` ADD COLUMN `r_affiliation` varchar(255) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT ''所在单位院系或研究单位'' AFTER `r_stu_phone`',
  'SELECT ''r_affiliation exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND INDEX_NAME = 'uk_t_register_info_course_user') = 0,
  'ALTER TABLE `t_register_info` ADD UNIQUE INDEX `uk_t_register_info_course_user` (`c_id`, `r_user_id`)',
  'SELECT ''uk_t_register_info_course_user exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND COLUMN_NAME = 'r_research_experience') = 0,
  'ALTER TABLE `t_register_info` ADD COLUMN `r_research_experience` varchar(1000) COLLATE utf8_unicode_ci DEFAULT NULL COMMENT ''简要介绍研究经历'' AFTER `r_clom_plan`',
  'SELECT ''r_research_experience exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND INDEX_NAME = 'idx_t_register_info_course') = 0,
  'ALTER TABLE `t_register_info` ADD INDEX `idx_t_register_info_course` (`c_id`)',
  'SELECT ''idx_t_register_info_course exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 't_register_info'
     AND INDEX_NAME = 'idx_t_register_info_review_status') = 0,
  'ALTER TABLE `t_register_info` ADD INDEX `idx_t_register_info_review_status` (`r_review_status`)',
  'SELECT ''idx_t_register_info_review_status exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
