USE `research_team_portal`;

SET NAMES utf8mb4;

SET @schema_name = DATABASE();

SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name AND TABLE_NAME = 't_curriculum_work' AND COLUMN_NAME = 'cf_original_name') = 0,
  'ALTER TABLE `t_curriculum_work` ADD COLUMN `cf_original_name` varchar(255) DEFAULT NULL COMMENT ''原始文件名'' AFTER `cf_path`',
  'SELECT ''cf_original_name exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name AND TABLE_NAME = 't_curriculum_work' AND COLUMN_NAME = 'cf_content_type') = 0,
  'ALTER TABLE `t_curriculum_work` ADD COLUMN `cf_content_type` varchar(120) DEFAULT NULL COMMENT ''文件内容类型'' AFTER `cf_original_name`',
  'SELECT ''cf_content_type exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name AND TABLE_NAME = 't_curriculum_work' AND COLUMN_NAME = 'cf_file_size') = 0,
  'ALTER TABLE `t_curriculum_work` ADD COLUMN `cf_file_size` bigint DEFAULT NULL COMMENT ''文件大小（字节）'' AFTER `cf_content_type`',
  'SELECT ''cf_file_size exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS `training_assignment_submissions` (
  `tas_id` bigint NOT NULL AUTO_INCREMENT COMMENT '作业提交编号',
  `c_id` bigint NOT NULL COMMENT '课程编号',
  `r_id` bigint NOT NULL COMMENT '报名记录编号',
  `user_id` bigint NOT NULL COMMENT '提交用户编号',
  `student_name` varchar(100) NOT NULL COMMENT '提交人姓名快照',
  `student_email` varchar(200) DEFAULT NULL COMMENT '提交人邮箱快照',
  `assignment_name` varchar(200) NOT NULL COMMENT '用户填写的作业名称',
  `original_filename` varchar(255) NOT NULL COMMENT '原始文件名',
  `stored_path` varchar(500) NOT NULL COMMENT '私有存储路径',
  `content_type` varchar(120) DEFAULT NULL COMMENT '文件内容类型',
  `file_size` bigint NOT NULL COMMENT '文件大小（字节）',
  `submitted_at` datetime NOT NULL COMMENT '提交时间',
  `updated_at` datetime NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`tas_id`),
  KEY `idx_training_assignment_course` (`c_id`),
  KEY `idx_training_assignment_user` (`user_id`),
  KEY `idx_training_assignment_registration` (`r_id`),
  KEY `idx_training_assignment_submitted_at` (`submitted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='培训课程作业提交表';
