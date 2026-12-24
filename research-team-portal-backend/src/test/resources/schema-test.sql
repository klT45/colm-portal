-- 测试用 H2 schema，只建本次改动涉及的表，字段约束与生产 MySQL 保持一致。
-- 关键点：users.phone 为 NULL 且带唯一索引 —— 用于验证「多个用户不填手机号」不会冲突。

DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS user_profiles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

CREATE TABLE roles (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  code         VARCHAR(32)  NOT NULL UNIQUE,
  name         VARCHAR(64)  NOT NULL,
  description  VARCHAR(255) NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  username       VARCHAR(50)  NOT NULL,
  email          VARCHAR(255) NOT NULL,
  -- 与生产迁移一致：可为 NULL，唯一索引允许多行 NULL
  phone          VARCHAR(32)  NULL,
  real_name      VARCHAR(100) NULL,
  password_hash  VARCHAR(255) NOT NULL,
  avatar_url     VARCHAR(512) NULL,
  status         TINYINT      NOT NULL DEFAULT 1,
  deleted_id     BIGINT       NOT NULL DEFAULT 0,
  last_login_at  TIMESTAMP    NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uk_users_username UNIQUE (username),
  CONSTRAINT uk_users_email    UNIQUE (email),
  CONSTRAINT uk_users_phone    UNIQUE (phone)
);

CREATE TABLE user_profiles (
  user_id             BIGINT       NOT NULL PRIMARY KEY,
  country             VARCHAR(128) NOT NULL,
  country_iso         CHAR(2)      NOT NULL,
  city                VARCHAR(128) NOT NULL,
  postal_code         VARCHAR(32)  NOT NULL,
  organization        VARCHAR(255) NOT NULL,
  organization_type   CHAR(2)      NOT NULL,
  identity_code       CHAR(2)      NOT NULL,
  research_direction  VARCHAR(255) NOT NULL,
  created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_roles (
  user_id  BIGINT NOT NULL,
  role_id  BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

INSERT INTO roles (code, name) VALUES ('admin', '管理员');
INSERT INTO roles (code, name) VALUES ('internal', '内部用户');
INSERT INTO roles (code, name) VALUES ('user', '普通用户');
