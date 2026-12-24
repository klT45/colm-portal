-- MySQL 5.7 兼容版
-- 数据库：research_team_portal

CREATE DATABASE IF NOT EXISTS research_team_portal
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE research_team_portal;

-- ================
-- 1) 角色表
-- ================
CREATE TABLE IF NOT EXISTS roles (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(32)     NOT NULL COMMENT 'user/internal/admin',
  name          VARCHAR(64)     NOT NULL,
  description   VARCHAR(255)    NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_roles_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- ================
-- 2) 用户表（账户）
-- ================
CREATE TABLE IF NOT EXISTS users (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username       VARCHAR(50)     NOT NULL,
  email          VARCHAR(255)    NOT NULL,
  phone          VARCHAR(32)     NOT NULL,
  real_name      VARCHAR(100)    NULL,

  password_hash  VARCHAR(255)    NOT NULL COMMENT 'bcrypt/argon2 hash',
  avatar_url     VARCHAR(512)    NULL,

  status         TINYINT         NOT NULL DEFAULT 1 COMMENT '1=active,0=disabled',
  last_login_at  TIMESTAMP       NULL,

  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),

  UNIQUE KEY uk_users_username (username),
  UNIQUE KEY uk_users_email    (email),
  UNIQUE KEY uk_users_phone    (phone),

  KEY idx_users_status     (status),
  KEY idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账户表';

-- ================
-- 3) 用户资料表（注册信息）
-- ================
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id             BIGINT UNSIGNED NOT NULL,

  country             VARCHAR(128) NOT NULL,
  country_iso         CHAR(2)      NOT NULL COMMENT 'ISO-3166-1 alpha-2，如 CN/US',
  city                VARCHAR(128) NOT NULL,
  postal_code         VARCHAR(32)  NOT NULL,

  organization        VARCHAR(255) NOT NULL,
  organization_type   CHAR(2)      NOT NULL COMMENT '01~05',
  identity_code       CHAR(2)      NOT NULL COMMENT '01~05',
  research_direction  VARCHAR(255) NOT NULL,

  created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id),

  CONSTRAINT fk_profiles_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  KEY idx_profiles_country_iso (country_iso),
  KEY idx_profiles_org_type    (organization_type),
  KEY idx_profiles_identity    (identity_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资料扩展表';

-- ================
-- 4) 用户-角色关联表（多对多）
-- ================
CREATE TABLE IF NOT EXISTS user_roles (
  user_id    BIGINT UNSIGNED NOT NULL,
  role_id    BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, role_id),

  CONSTRAINT fk_user_roles_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_user_roles_role
    FOREIGN KEY (role_id) REFERENCES roles(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  KEY idx_user_roles_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- ================
-- 5) 初始化角色
-- ================
INSERT INTO roles (code, name, description) VALUES
  ('user',     'Registered User', 'Registered user'),
  ('internal', 'Internal Staff',  'Internal staff user'),
  ('admin',    'Administrator',   'Administrator')
ON DUPLICATE KEY UPDATE
  name        = VALUES(name),
  description = VALUES(description);

-- ================
-- 6) 示例：插入一个 internal 账号（可选）
--    注意：password_hash 请换成真实的 bcrypt/argon2 哈希
-- ================
INSERT INTO users (username, email, phone, real_name, password_hash, status) VALUES
  ('internal', 'internal@portal.local', '00000000000', 'Internal Staff',
   '$2a$12$REPLACE_WITH_REAL_BCRYPT_HASH', 1)
ON DUPLICATE KEY UPDATE
  email      = VALUES(email),
  phone      = VALUES(phone),
  real_name  = VALUES(real_name),
  status     = VALUES(status);

-- 对应资料（占位数据，按需修改）
INSERT INTO user_profiles (
  user_id, country, country_iso, city, postal_code,
  organization, organization_type, identity_code, research_direction
)
SELECT
  u.id, 'China', 'CN', 'Guangzhou', '510000',
  'Sun Yat-sen University', '03', '05', 'Land–Atmosphere Interaction'
FROM users u
WHERE u.username = 'internal'
ON DUPLICATE KEY UPDATE
  country            = VALUES(country),
  country_iso        = VALUES(country_iso),
  city               = VALUES(city),
  postal_code        = VALUES(postal_code),
  organization       = VALUES(organization),
  organization_type  = VALUES(organization_type),
  identity_code      = VALUES(identity_code),
  research_direction = VALUES(research_direction);

-- 赋予 internal 角色
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.code = 'internal'
WHERE u.username = 'internal'
ON DUPLICATE KEY UPDATE
  role_id = VALUES(role_id);

INSERT INTO users (username, email, phone, real_name, password_hash, status) VALUES
  ('daiyongjiu', 'admin@portal.local', '11111111111', 'Administrator',
   '$2a$10$nUpL6rZ1DCYW9wBja8I/H.KWp73wRgty5UpPgpauhNGnhUu6YJMHq', 1)
ON DUPLICATE KEY UPDATE
  email      = VALUES(email),
  phone      = VALUES(phone),
  real_name  = VALUES(real_name),
  status     = VALUES(status);

INSERT INTO user_profiles (
  user_id, country, country_iso, city, postal_code,
  organization, organization_type, identity_code, research_direction
)
SELECT
  u.id, 'China', 'CN', 'Guangzhou', '510000',
  'Sun Yat-sen University', '03', '05', 'Land–Atmosphere Interaction'
FROM users u
WHERE u.username = 'daiyongjiu'
ON DUPLICATE KEY UPDATE
  country            = VALUES(country),
  country_iso        = VALUES(country_iso),
  city               = VALUES(city),
  postal_code        = VALUES(postal_code),
  organization       = VALUES(organization),
  organization_type  = VALUES(organization_type),
  identity_code      = VALUES(identity_code),
  research_direction = VALUES(research_direction);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.code = 'admin'
WHERE u.username = 'daiyongjiu'
ON DUPLICATE KEY UPDATE
  role_id = VALUES(role_id);

CREATE TABLE IF NOT EXISTS page_layouts (
  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  page_key             VARCHAR(128)    NOT NULL,
  draft_schema_json    LONGTEXT        NOT NULL,
  published_schema_json LONGTEXT       NULL,
  published            TINYINT         NOT NULL DEFAULT 0,
  created_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                        ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_page_layouts_page_key (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;