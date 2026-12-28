-- ============================================================================
-- V1 基线建表脚本（baseline_version = 1）
--
-- 适用场景：
--   1. 已有业务表但未接入 Flyway 的数据库：启动时 baseline 到 version=1，本脚本被跳过，
--      不修改任何现有表结构与数据（users.phone 可空、deleted_id、课程详情扩展列等以库内现状为准）。
--   2. 全新空数据库：从头执行本脚本创建全部 27 张业务表（CREATE TABLE IF NOT EXISTS），
--      并写入基础角色（user / internal / admin），不插入演示用户或业务种子数据。
--
-- 合并来源（已核对）：
--   - database/schema/*.sql（11 个文件中的全部业务表）
--   - database/archive/2026-06-25_15-28-00_database.sql（t_curriculum / t_curriculum_details /
--     t_curriculum_work / t_register_info 原始建表）
--   - database/migrations/training_course_detail_fields_update.sql（t_curriculum 6 个详情字段）
--   - database/migrations/training_registration_table_update.sql（r_user_id、r_affiliation、
--     r_research_experience、uk_t_register_info_course_user 及索引）
--   - database/migrations/user_soft_delete_update.sql（users.deleted_id、三列复合唯一索引）
--   - training_course_workspace_tables.sql（t_curriculum_work.cf_original_name / cf_content_type /
--     cf_file_size、training_assignment_submissions 表）
--   - src/main/resources/2026-07-27 手机号可选调整（users.phone 改为 NULL）及 mail_templates / site_mails
--   - JPA 实体补充字段：t_register_info.r_review_at（TrainingRegistrationEntity.reviewAt）
--
-- 注意：
--   - 本脚本由 Flyway 在目标连接库内执行，不包含 CREATE DATABASE / USE / SET NAMES 等会话级语句。
--   - 原 MySQL ENUM 列在 JPA 中均为 String，基线统一用 VARCHAR 表达并在注释注明取值，兼容 H2 测试。
-- ============================================================================

-- ---------------- 1. 用户、角色与资料 ----------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT,
  `code`        VARCHAR(32)  NOT NULL COMMENT 'user/internal/admin',
  `name`        VARCHAR(64)  NOT NULL,
  `description` VARCHAR(255) NULL,
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_roles_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

CREATE TABLE IF NOT EXISTS `users` (
  `id`            BIGINT       NOT NULL AUTO_INCREMENT,
  `username`      VARCHAR(50)  NOT NULL,
  `email`         VARCHAR(255) NOT NULL,
  `phone`         VARCHAR(32)  NULL COMMENT '手机号，可选；唯一索引允许多行为 NULL',
  `real_name`     VARCHAR(100) NULL,
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'bcrypt/argon2 hash',
  `avatar_url`    VARCHAR(512) NULL,
  `status`        TINYINT      NOT NULL DEFAULT 1 COMMENT '1=active,0=disabled',
  `deleted_id`    BIGINT       NOT NULL DEFAULT 0 COMMENT '0=有效账号，删除后记录原用户ID',
  `last_login_at` TIMESTAMP    NULL,
  `created_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_username` (`username`, `deleted_id`),
  UNIQUE KEY `uk_users_email`    (`email`, `deleted_id`),
  UNIQUE KEY `uk_users_phone`    (`phone`, `deleted_id`),
  KEY `idx_users_status`     (`status`),
  KEY `idx_users_created_at` (`created_at`),
  KEY `idx_users_deleted_id` (`deleted_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账户表';

CREATE TABLE IF NOT EXISTS `user_profiles` (
  `user_id`            BIGINT       NOT NULL,
  `country`            VARCHAR(128) NOT NULL,
  `country_iso`        CHAR(2)      NOT NULL COMMENT 'ISO-3166-1 alpha-2，如 CN/US',
  `city`               VARCHAR(128) NOT NULL,
  `postal_code`        VARCHAR(32)  NOT NULL,
  `organization`       VARCHAR(255) NOT NULL,
  `organization_type`  CHAR(2)      NOT NULL COMMENT '01~05',
  `identity_code`      CHAR(2)      NOT NULL COMMENT '01~05',
  `research_direction` VARCHAR(255) NOT NULL,
  `created_at`         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  KEY `idx_profiles_country_iso` (`country_iso`),
  KEY `idx_profiles_org_type`    (`organization_type`),
  KEY `idx_profiles_identity`    (`identity_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户资料扩展表';

CREATE TABLE IF NOT EXISTS `user_roles` (
  `user_id`    BIGINT    NOT NULL,
  `role_id`    BIGINT    NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`, `role_id`),
  CONSTRAINT `fk_user_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  KEY `idx_user_roles_role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 基础角色幂等初始化（仅在新库首次执行 V1 时生效；不创建任何用户账号）
INSERT INTO `roles` (`code`, `name`, `description`) VALUES
  ('user',     'Registered User', 'Registered user'),
  ('internal', 'Internal Staff',  'Internal staff user'),
  ('admin',    'Administrator',   'Administrator')
ON DUPLICATE KEY UPDATE
  `name`        = VALUES(`name`),
  `description` = VALUES(`description`);

-- ---------------- 2. 页面布局与页面内容 ----------------
CREATE TABLE IF NOT EXISTS `page_layouts` (
  `id`                    BIGINT      NOT NULL AUTO_INCREMENT,
  `page_key`              VARCHAR(128) NOT NULL,
  `draft_schema_json`     LONGTEXT     NOT NULL,
  `published_schema_json` LONGTEXT     NULL,
  `published`             TINYINT      NOT NULL DEFAULT 0,
  `created_at`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_page_layouts_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='页面布局配置表';

CREATE TABLE IF NOT EXISTS `page_contents` (
  `id`                      BIGINT       NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
  `page_key`                VARCHAR(128) NOT NULL COMMENT 'Page identifier, e.g. home',
  `draft_content_json`      LONGTEXT     NOT NULL COMMENT 'Draft business content JSON',
  `published_content_json`  LONGTEXT     DEFAULT NULL COMMENT 'Published business content JSON',
  `published`               TINYINT(1)   NOT NULL DEFAULT 0 COMMENT 'Whether published snapshot exists',
  `created_at`              TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  `updated_at`              TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated time',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_page_contents_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Editable page business content snapshots';

-- ---------------- 3. 数据集与关键词 ----------------
CREATE TABLE IF NOT EXISTS `datasets` (
  `id`                  VARCHAR(50)  NOT NULL PRIMARY KEY COMMENT '数据集ID',
  `name`                VARCHAR(255) NOT NULL COMMENT '数据集名称',
  `description`         TEXT         COMMENT '简短描述',
  `long_description`    TEXT         COMMENT '详细描述',
  `access_level`        VARCHAR(20)  DEFAULT 'Public' COMMENT '访问级别: Public/Restricted',
  `image_url`           VARCHAR(500) COMMENT '封面图片URL',
  `intro_image_url`     VARCHAR(500) COMMENT '介绍图片URL',
  `preview_image_url`   VARCHAR(500) COMMENT '预览图片URL',
  `resolution`          VARCHAR(100) COMMENT '空间分辨率',
  `citation`            TEXT         COMMENT '引用方式',
  `download_url`        VARCHAR(500) COMMENT '数据集整体下载链接',
  `visualization_url`   VARCHAR(500) COMMENT '可视化链接',
  `documentation_url`   VARCHAR(500) COMMENT '文档链接',
  `start_year`          INT          COMMENT '起始年份',
  `end_year`            INT          COMMENT '结束年份',
  `regions`             JSON         COMMENT '区域列表 JSON',
  `features`            JSON         COMMENT '特征列表 JSON'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据集主表';

CREATE TABLE IF NOT EXISTS `keywords` (
  `id`   INT          NOT NULL AUTO_INCREMENT COMMENT '关键词ID',
  `name` VARCHAR(100) NOT NULL UNIQUE COMMENT '关键词名称（唯一）',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='关键词表';

CREATE TABLE IF NOT EXISTS `dataset_keywords` (
  `dataset_id` VARCHAR(50) NOT NULL COMMENT '数据集ID',
  `keyword_id` INT         NOT NULL COMMENT '关键词ID',
  PRIMARY KEY (`dataset_id`, `keyword_id`),
  FOREIGN KEY (`dataset_id`) REFERENCES `datasets` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`keyword_id`) REFERENCES `keywords` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据集-关键词关联表';

CREATE TABLE IF NOT EXISTS `variables` (
  `id`           INT          NOT NULL AUTO_INCREMENT COMMENT '变量ID',
  `dataset_id`   VARCHAR(50)  NOT NULL COMMENT '数据集ID',
  `name`         VARCHAR(100) NOT NULL COMMENT '变量名称',
  `description`  TEXT         COMMENT '变量描述',
  `unit`         VARCHAR(50)  COMMENT '单位',
  `year`         INT          NOT NULL COMMENT '年份',
  `filename`     VARCHAR(255) NOT NULL COMMENT '文件名',
  `size`         BIGINT       DEFAULT 0 COMMENT '文件大小(字节)',
  `download_url` VARCHAR(500) COMMENT '下载URL',
  PRIMARY KEY (`id`),
  FOREIGN KEY (`dataset_id`) REFERENCES `datasets` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_dataset_variable_year` (`dataset_id`, `name`, `year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='变量表';

-- ---------------- 4. 文档与软件 ----------------
CREATE TABLE IF NOT EXISTS `doc_type` (
  `id`          INT          NOT NULL AUTO_INCREMENT COMMENT '类型ID',
  `type_name`   VARCHAR(100) NOT NULL COMMENT '类型名称',
  `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_type_name` (`type_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文档资料类型表';

CREATE TABLE IF NOT EXISTS `doc` (
  `id`           INT          NOT NULL AUTO_INCREMENT COMMENT '文档ID',
  `doc_name`     VARCHAR(255) NOT NULL COMMENT '文档名称',
  `download_url` VARCHAR(500) NOT NULL COMMENT '下载地址',
  `file_type`    VARCHAR(50)  NOT NULL COMMENT '文件类型',
  `type_id`      INT          NOT NULL COMMENT '文档类型ID',
  `update_time`  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `is_deleted`   TINYINT(1)   DEFAULT 0 COMMENT '逻辑删除字段: 0-未删除, 1-已删除',
  `create_time`  DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_type_id` (`type_id`),
  KEY `idx_is_deleted` (`is_deleted`),
  CONSTRAINT `fk_doc_type` FOREIGN KEY (`type_id`) REFERENCES `doc_type` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文档资料表';

CREATE TABLE IF NOT EXISTS `software` (
  `id`            INT          NOT NULL AUTO_INCREMENT COMMENT '软件ID',
  `software_name` VARCHAR(255) NOT NULL COMMENT '软件名称',
  `download_url`  VARCHAR(500) NOT NULL COMMENT '下载地址',
  `description`   VARCHAR(500) DEFAULT NULL COMMENT '软件描述',
  `create_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='软件表';

-- ---------------- 5. 意见反馈与会议通知 ----------------
CREATE TABLE IF NOT EXISTS `feedbacks` (
  `id`          BIGINT       NOT NULL AUTO_INCREMENT,
  `user_id`     BIGINT       NOT NULL COMMENT '提交反馈的用户ID',
  `title`       VARCHAR(200) NOT NULL COMMENT '反馈标题',
  `content`     TEXT         NOT NULL COMMENT '反馈内容',
  `status`      VARCHAR(20)  NOT NULL DEFAULT 'pending' COMMENT 'pending/reviewed/resolved',
  `admin_reply` TEXT         NULL COMMENT '管理员回复',
  `created_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_feedbacks_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  KEY `idx_feedbacks_user_id`    (`user_id`),
  KEY `idx_feedbacks_status`     (`status`),
  KEY `idx_feedbacks_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户意见反馈表';

CREATE TABLE IF NOT EXISTS `meeting_notices` (
  `id`           BIGINT       NOT NULL AUTO_INCREMENT,
  `title_cn`     VARCHAR(255) NOT NULL,
  `title_en`     VARCHAR(255) DEFAULT NULL,
  `summary_cn`   VARCHAR(500) DEFAULT NULL,
  `summary_en`   VARCHAR(500) DEFAULT NULL,
  `content_cn`   TEXT         NOT NULL,
  `content_en`   TEXT         DEFAULT NULL,
  `meeting_time` DATETIME     DEFAULT NULL,
  `location_cn`  VARCHAR(255) DEFAULT NULL,
  `location_en`  VARCHAR(255) DEFAULT NULL,
  `speaker_cn`   VARCHAR(255) DEFAULT NULL,
  `speaker_en`   VARCHAR(255) DEFAULT NULL,
  `status`       VARCHAR(32)  NOT NULL DEFAULT 'published',
  `is_pinned`    TINYINT(1)   NOT NULL DEFAULT 0,
  `sort_order`   INT          NOT NULL DEFAULT 0,
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `published_at` DATETIME     DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_meeting_notices_public` (`status`, `is_pinned`, `meeting_time`, `published_at`),
  KEY `idx_meeting_notices_sort` (`sort_order`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议通知表';

-- ---------------- 6. 模式与模式文件 ----------------
CREATE TABLE IF NOT EXISTS `model` (
  `id`              INT          NOT NULL AUTO_INCREMENT COMMENT '模式ID',
  `name`            VARCHAR(200) NOT NULL COMMENT '模式名称',
  `full_name`       VARCHAR(500) DEFAULT NULL COMMENT '模式全名',
  `description`     TEXT         DEFAULT NULL COMMENT '模式简介',
  `version`         VARCHAR(50)  DEFAULT NULL COMMENT '版本号',
  `cover_image_url` VARCHAR(500) DEFAULT NULL COMMENT '封面图片URL',
  `is_deleted`      TINYINT(1)   DEFAULT 0 COMMENT '逻辑删除: 0-未删除, 1-已删除',
  `create_time`     DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`     DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_model_is_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模式表';

CREATE TABLE IF NOT EXISTS `model_file` (
  `id`           INT          NOT NULL AUTO_INCREMENT COMMENT '文件ID',
  `model_id`     INT          NOT NULL COMMENT '所属模式ID',
  `file_name`    VARCHAR(300) NOT NULL COMMENT '文件显示名称',
  `file_type`    VARCHAR(20)  NOT NULL COMMENT '文件类型：DOCUMENT / SOURCE_CODE / DATA',
  `file_url`     VARCHAR(500) NOT NULL COMMENT '文件路径',
  `description`  TEXT         DEFAULT NULL COMMENT '文件说明',
  `access_level` VARCHAR(20)  DEFAULT 'PUBLIC' COMMENT '访问级别: PUBLIC/RESTRICTED',
  `sort_order`   INT          DEFAULT 0 COMMENT '排序',
  `parent_id`    INT          DEFAULT NULL COMMENT '父级文件ID（用于构建目录树）',
  `is_directory` TINYINT(1)   DEFAULT 0 COMMENT '是否为目录',
  `create_time`  DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_model_id` (`model_id`),
  KEY `idx_file_type` (`file_type`),
  KEY `idx_parent_id` (`parent_id`),
  CONSTRAINT `fk_model_file_model`  FOREIGN KEY (`model_id`)  REFERENCES `model` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_model_file_parent` FOREIGN KEY (`parent_id`) REFERENCES `model_file` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模式文件表';

-- ---------------- 7. 研究成果、科研项目、团队成员 ----------------
CREATE TABLE IF NOT EXISTS `publications` (
  `id`               INT          NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `publication_type` VARCHAR(64)  NOT NULL COMMENT '出版物类型：土地模型技术指南 / ISI索引期刊论文',
  `title`            TEXT         NOT NULL COMMENT '标题',
  `authors`          TEXT         COMMENT '作者',
  `year`             INT          COMMENT '年份',
  `source`           VARCHAR(255) COMMENT '来源（如报告号、出版方）',
  `url`              VARCHAR(500) COMMENT '链接',
  `journal`          VARCHAR(255) COMMENT '期刊名称',
  `volume`           VARCHAR(100) COMMENT '卷号',
  `pages`            VARCHAR(100) COMMENT '页码',
  `doi`              VARCHAR(255) COMMENT 'DOI',
  `created_at`       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='论文著作信息存储表';

CREATE TABLE IF NOT EXISTS `research_project` (
  `id`             INT          NOT NULL AUTO_INCREMENT COMMENT '项目ID',
  `project_name`   VARCHAR(500) NOT NULL COMMENT '项目名称',
  `role`           VARCHAR(50)  NOT NULL COMMENT '角色: 首席研究员/PI/课题负责人等',
  `funding_agency` VARCHAR(200) DEFAULT NULL COMMENT '资助机构',
  `start_year`     INT          NOT NULL COMMENT '开始年份',
  `end_year`       INT          DEFAULT NULL COMMENT '结束年份',
  `description`    TEXT         DEFAULT NULL COMMENT '项目简介',
  `is_deleted`     TINYINT(1)   DEFAULT 0 COMMENT '逻辑删除字段: 0-未删除, 1-已删除',
  `create_time`    DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`    DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_project_is_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科研项目表';

CREATE TABLE IF NOT EXISTS `team_members` (
  `id`           BIGINT       NOT NULL AUTO_INCREMENT,
  `member_code`  VARCHAR(64)  NOT NULL,
  `name_cn`      VARCHAR(255) NULL,
  `name_en`      VARCHAR(255) NOT NULL,
  `role_cn`      VARCHAR(255) NULL,
  `role_en`      VARCHAR(255) NOT NULL,
  `bio_cn`       TEXT         NULL,
  `bio_en`       TEXT         NOT NULL,
  `avatar_url`   VARCHAR(512) NOT NULL,
  `profile_url`  VARCHAR(512) NULL,
  `sort_order`   INT          NOT NULL DEFAULT 0,
  `is_deleted`   TINYINT(1)   NOT NULL DEFAULT 0,
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_team_members_member_code` (`member_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='团队成员表';

-- ---------------- 8. 培训课程与报名 ----------------
CREATE TABLE IF NOT EXISTS `t_curriculum` (
  `c_id`                 BIGINT       NOT NULL AUTO_INCREMENT COMMENT '课程编号',
  `c_name`               VARCHAR(200) DEFAULT NULL COMMENT '课程标题',
  `c_desc`               VARCHAR(500) DEFAULT NULL COMMENT '课程描述',
  `c_delivery_format`    VARCHAR(200) DEFAULT NULL COMMENT '授课形式',
  `c_target_audience`    TEXT         COMMENT '招生对象',
  `c_main_content`       TEXT         COMMENT '课程主要内容',
  `c_learning_tasks`     TEXT         COMMENT '学习任务',
  `c_fee_description`    TEXT         COMMENT '费用说明',
  `c_admission_notice`   TEXT         COMMENT '申请与录取说明',
  `c_start_date`         DATETIME     DEFAULT NULL COMMENT '课程开始日期',
  `c_end_date`           DATETIME     DEFAULT NULL COMMENT '课程结束日期',
  `c_register_start_date` DATETIME    DEFAULT NULL COMMENT '报名开始日期',
  `c_register_end_date`  DATETIME     DEFAULT NULL COMMENT '报名结束日期',
  `c_local`              VARCHAR(200) DEFAULT NULL COMMENT '课程举行地点',
  `c_online`             VARCHAR(1)   DEFAULT NULL COMMENT '是否线上举行：1=是，0=否',
  `c_number_limit`       INT          DEFAULT NULL COMMENT '课程参加人数限制',
  `c_teachers`           VARCHAR(200) DEFAULT NULL COMMENT '授课教师',
  PRIMARY KEY (`c_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='培训课程表';

CREATE TABLE IF NOT EXISTS `t_curriculum_details` (
  `cd_id`         BIGINT       NOT NULL AUTO_INCREMENT COMMENT '课程内容编号',
  `cd_title`      VARCHAR(200) DEFAULT NULL COMMENT '课程主题',
  `cd_teachers`   VARCHAR(200) DEFAULT NULL COMMENT '授课教师(未设置时继承课程授课教师)',
  `cd_local`      VARCHAR(200) DEFAULT NULL COMMENT '上课地点',
  `cd_start_time` DATETIME     DEFAULT NULL COMMENT '上课开始时间',
  `cd_end_time`   DATETIME     DEFAULT NULL COMMENT '上课结束时间',
  `c_id`          BIGINT       DEFAULT NULL COMMENT '课程编号',
  PRIMARY KEY (`cd_id`),
  KEY `idx_t_curriculum_details_c_id` (`c_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程安排明细表';

CREATE TABLE IF NOT EXISTS `t_curriculum_work` (
  `cw_id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '课程文件编号',
  `c_id`             BIGINT       DEFAULT NULL COMMENT '课程编号',
  `r_id`             BIGINT       DEFAULT NULL COMMENT '上传者',
  `cf_path`          VARCHAR(200) DEFAULT NULL COMMENT '文件存储地址',
  `cf_original_name` VARCHAR(255) DEFAULT NULL COMMENT '原始文件名',
  `cf_content_type`  VARCHAR(120) DEFAULT NULL COMMENT '文件内容类型',
  `cf_file_size`     BIGINT       DEFAULT NULL COMMENT '文件大小（字节）',
  `cf_upload_time`   DATETIME     DEFAULT NULL COMMENT '上传时间',
  PRIMARY KEY (`cw_id`),
  KEY `idx_t_curriculum_work_c_id` (`c_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程资料文件表';

CREATE TABLE IF NOT EXISTS `t_register_info` (
  `r_id`                         BIGINT        NOT NULL AUTO_INCREMENT COMMENT '报名信息编号',
  `r_user_id`                    BIGINT        DEFAULT NULL COMMENT '报名账号ID',
  `r_stu_name`                   VARCHAR(50)   DEFAULT NULL COMMENT '报名学生姓名',
  `r_stu_gender`                 VARCHAR(1)    DEFAULT '0' COMMENT '学生性别：0=保密，1=男，2=女',
  `r_stu_email`                  VARCHAR(200)  DEFAULT NULL COMMENT '学生邮箱',
  `r_stu_phone`                  VARCHAR(100)  DEFAULT NULL COMMENT '联系电话',
  `r_affiliation`                VARCHAR(255)  DEFAULT NULL COMMENT '所在单位院系或研究单位',
  `r_work_study_step`            VARCHAR(1)    DEFAULT '1' COMMENT '工作学习阶段：1=本科生，2=硕士生，3=博士生，4=博士后，5=青年科学家，0=其他',
  `r_work_study_step_desc`       VARCHAR(200)  DEFAULT NULL COMMENT '自定义工作学习阶段内容(仅限其他使用)',
  `r_has_group`                  VARCHAR(1)    DEFAULT '0' COMMENT '是否有所属团队：0=没有，1=有',
  `r_chief_researcher_names`     VARCHAR(200)  DEFAULT NULL COMMENT '团队首席研究员姓名、导师姓名',
  `r_level_linux`                INT           DEFAULT '1' COMMENT 'LINUX熟悉程度：1为0基础，10为精通',
  `r_has_skilled_program_language` VARCHAR(1)  DEFAULT '0' COMMENT '是否擅长某种编程语言：0=否，1=是',
  `r_program_languages`          VARCHAR(200)  DEFAULT NULL COMMENT '擅长编程语言种类',
  `r_why_register`               VARCHAR(300)  DEFAULT NULL COMMENT '为什么需要参加CoLM培训',
  `r_has_used_model`             VARCHAR(1)    DEFAULT '0' COMMENT '是否有模式使用经历：0=无，1=有',
  `r_research_direction`         VARCHAR(500)  DEFAULT NULL COMMENT '研究方向',
  `r_has_clom_plan`              VARCHAR(1)    DEFAULT NULL COMMENT '是否有CoLM研究计划：0=否，1=是',
  `r_clom_plan`                  VARCHAR(500)  DEFAULT NULL COMMENT '研究计划介绍',
  `r_research_experience`        VARCHAR(1000) DEFAULT NULL COMMENT '简要介绍研究经历',
  `r_review_status`              VARCHAR(2)    DEFAULT '0' COMMENT '报名信息状态：0=待审核，1=审核中，2=审核成功，-1=审核不通过',
  `r_review_mark`                VARCHAR(500)  DEFAULT NULL COMMENT '报名状态备注',
  `r_review_at`                  DATETIME(3)   DEFAULT NULL COMMENT '管理员实际审核通过/不通过时间；未审核时为空',
  `c_id`                         BIGINT        DEFAULT NULL COMMENT '报名课程ID',
  PRIMARY KEY (`r_id`),
  UNIQUE KEY `uk_t_register_info_course_user` (`c_id`, `r_user_id`),
  KEY `idx_t_register_info_course` (`c_id`),
  KEY `idx_t_register_info_review_status` (`r_review_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='培训课程报名申请表';

CREATE TABLE IF NOT EXISTS `training_assignment_submissions` (
  `tas_id`            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '作业提交编号',
  `c_id`              BIGINT       NOT NULL COMMENT '课程编号',
  `r_id`              BIGINT       NOT NULL COMMENT '报名记录编号',
  `user_id`           BIGINT       NOT NULL COMMENT '提交用户编号',
  `student_name`      VARCHAR(100) NOT NULL COMMENT '提交人姓名快照',
  `student_email`     VARCHAR(200) DEFAULT NULL COMMENT '提交人邮箱快照',
  `assignment_name`   VARCHAR(200) NOT NULL COMMENT '用户填写的作业名称',
  `original_filename` VARCHAR(255) NOT NULL COMMENT '原始文件名',
  `stored_path`       VARCHAR(500) NOT NULL COMMENT '私有存储路径',
  `content_type`      VARCHAR(120) DEFAULT NULL COMMENT '文件内容类型',
  `file_size`         BIGINT       NOT NULL COMMENT '文件大小（字节）',
  `submitted_at`      DATETIME     NOT NULL COMMENT '提交时间',
  `updated_at`        DATETIME     NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`tas_id`),
  KEY `idx_training_assignment_course` (`c_id`),
  KEY `idx_training_assignment_user` (`user_id`),
  KEY `idx_training_assignment_registration` (`r_id`),
  KEY `idx_training_assignment_submitted_at` (`submitted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='培训课程作业提交表';

-- ---------------- 9. 站内信与邮件模板 ----------------
CREATE TABLE IF NOT EXISTS `mail_templates` (
  `id`         BIGINT       NOT NULL AUTO_INCREMENT,
  `code`       VARCHAR(64)  NOT NULL,
  `name`       VARCHAR(100) NOT NULL,
  `subject`    VARCHAR(255) NOT NULL,
  `body`       TEXT         NOT NULL,
  `enabled`    TINYINT(1)   NOT NULL DEFAULT 1,
  `created_at` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_mail_templates_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='邮件模板表';

CREATE TABLE IF NOT EXISTS `site_mails` (
  `id`            BIGINT       NOT NULL AUTO_INCREMENT,
  `user_id`       BIGINT       NOT NULL,
  `template_code` VARCHAR(64)  DEFAULT NULL,
  `related_type`  VARCHAR(32)  DEFAULT NULL,
  `related_id`    BIGINT       DEFAULT NULL,
  `subject`       VARCHAR(255) NOT NULL,
  `body`          TEXT         NOT NULL,
  `is_read`       TINYINT(1)   NOT NULL DEFAULT 0,
  `created_at`    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_site_mails_user_created` (`user_id`, `created_at`),
  KEY `idx_site_mails_user_unread` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站内信表';
