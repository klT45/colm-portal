-- ============================================================
-- 手机号改为可选（内部用户添加、普通注册均不再强制绑定手机号）
--
-- 说明：
--   1. users.phone 原为 NOT NULL + UNIQUE。MySQL 的 UNIQUE 索引允许多行同时为
--      NULL，因此把列改成 NULL 后，唯一约束仍能防止「同一个真实手机号重复绑定」，
--      同时允许任意多个用户不填手机号。
--   2. 本项目 spring.jpa.hibernate.ddl-auto = none，需要手动执行本脚本。
--
-- 执行方式：
--   mysql -u root -p research_team_portal < 2026-07-27_phone_optional.sql
-- ============================================================

ALTER TABLE users
  MODIFY COLUMN phone VARCHAR(32) NULL COMMENT '手机号，可选；唯一索引允许多行为 NULL';

-- 历史数据清理（可选，默认注释）
--
-- 早期版本在用户不填手机号时，会写入一个 32 位 UUID 占位值来绕过 NOT NULL 约束。
-- 这些占位值会显示在管理后台的手机号列里。下面这条语句把它们清成 NULL。
--
-- 匹配条件：长度正好 32 且全为十六进制字符 —— 真实手机号不会是这种形态。
-- 请先用 SELECT 确认要改动的行，再执行 UPDATE。
--
-- SELECT id, username, email, phone FROM users
--   WHERE phone REGEXP '^[0-9a-f]{32}$';
--
-- UPDATE users SET phone = NULL
--   WHERE phone REGEXP '^[0-9a-f]{32}$';
