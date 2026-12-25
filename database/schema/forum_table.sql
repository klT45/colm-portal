-- 论坛反馈表
-- 基于现有数据库结构，不修改现有表
USE research_team_portal;

CREATE TABLE IF NOT EXISTS feedbacks (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        BIGINT UNSIGNED NOT NULL COMMENT '提交反馈的用户ID',
  title          VARCHAR(200)    NOT NULL COMMENT '反馈标题',
  content        TEXT            NOT NULL COMMENT '反馈内容',
  status         VARCHAR(20)     NOT NULL DEFAULT 'pending' COMMENT 'pending/reviewed/resolved',
  admin_reply    TEXT            NULL COMMENT '管理员回复',
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                   ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),

  CONSTRAINT fk_feedbacks_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  KEY idx_feedbacks_user_id (user_id),
  KEY idx_feedbacks_status (status),
  KEY idx_feedbacks_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户反馈表';
