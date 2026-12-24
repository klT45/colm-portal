-- 修改 users 表的 phone 字段，允许 NULL 值
-- 这样可以让用户在不提供手机号的情况下也能注册

ALTER TABLE users MODIFY COLUMN phone VARCHAR(32) NULL;

-- 验证修改结果
-- SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_TYPE 
-- FROM INFORMATION_SCHEMA.COLUMNS 
-- WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'phone';
