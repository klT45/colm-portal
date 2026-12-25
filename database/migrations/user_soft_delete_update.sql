USE `research_team_portal`;

SET NAMES utf8mb4;
SET @schema_name = DATABASE();

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 'users'
     AND COLUMN_NAME = 'deleted_id') = 0,
  'ALTER TABLE `users` ADD COLUMN `deleted_id` BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT ''0=有效账号，删除后记录原用户ID'' AFTER `status`',
  'SELECT ''deleted_id exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @username_index_columns = (
  SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX SEPARATOR ',')
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @schema_name
    AND TABLE_NAME = 'users'
    AND INDEX_NAME = 'uk_users_username'
);
SET @sql = CASE
  WHEN @username_index_columns IS NULL THEN
    'ALTER TABLE `users` ADD UNIQUE INDEX `uk_users_username` (`username`, `deleted_id`)'
  WHEN @username_index_columns = 'username' THEN
    'ALTER TABLE `users` DROP INDEX `uk_users_username`, ADD UNIQUE INDEX `uk_users_username` (`username`, `deleted_id`)'
  ELSE 'SELECT ''uk_users_username already supports soft delete'''
END;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @email_index_columns = (
  SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX SEPARATOR ',')
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @schema_name
    AND TABLE_NAME = 'users'
    AND INDEX_NAME = 'uk_users_email'
);
SET @sql = CASE
  WHEN @email_index_columns IS NULL THEN
    'ALTER TABLE `users` ADD UNIQUE INDEX `uk_users_email` (`email`, `deleted_id`)'
  WHEN @email_index_columns = 'email' THEN
    'ALTER TABLE `users` DROP INDEX `uk_users_email`, ADD UNIQUE INDEX `uk_users_email` (`email`, `deleted_id`)'
  ELSE 'SELECT ''uk_users_email already supports soft delete'''
END;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @phone_index_columns = (
  SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX SEPARATOR ',')
  FROM INFORMATION_SCHEMA.STATISTICS
  WHERE TABLE_SCHEMA = @schema_name
    AND TABLE_NAME = 'users'
    AND INDEX_NAME = 'uk_users_phone'
);
SET @sql = CASE
  WHEN @phone_index_columns IS NULL THEN
    'ALTER TABLE `users` ADD UNIQUE INDEX `uk_users_phone` (`phone`, `deleted_id`)'
  WHEN @phone_index_columns = 'phone' THEN
    'ALTER TABLE `users` DROP INDEX `uk_users_phone`, ADD UNIQUE INDEX `uk_users_phone` (`phone`, `deleted_id`)'
  ELSE 'SELECT ''uk_users_phone already supports soft delete'''
END;
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = IF(
  (SELECT COUNT(*)
   FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = @schema_name
     AND TABLE_NAME = 'users'
     AND INDEX_NAME = 'idx_users_deleted_id') = 0,
  'ALTER TABLE `users` ADD INDEX `idx_users_deleted_id` (`deleted_id`)',
  'SELECT ''idx_users_deleted_id exists'''
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT
  COLUMN_NAME,
  COLUMN_TYPE,
  IS_NULLABLE,
  COLUMN_DEFAULT,
  COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = @schema_name
  AND TABLE_NAME = 'users'
  AND COLUMN_NAME = 'deleted_id';

SELECT
  INDEX_NAME,
  NON_UNIQUE,
  GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX SEPARATOR ',') AS INDEX_COLUMNS
FROM INFORMATION_SCHEMA.STATISTICS
WHERE TABLE_SCHEMA = @schema_name
  AND TABLE_NAME = 'users'
  AND INDEX_NAME IN (
    'uk_users_username',
    'uk_users_email',
    'uk_users_phone',
    'idx_users_deleted_id'
  )
GROUP BY INDEX_NAME, NON_UNIQUE
ORDER BY INDEX_NAME;
