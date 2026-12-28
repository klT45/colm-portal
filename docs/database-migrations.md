# Flyway 数据库迁移说明（classpath:db/migration）

## 配置与行为
配置位于 `src/main/resources/application.yml` 的 `spring.flyway`：
- `locations: classpath:db/migration`
- `baseline-on-migrate: true`，`baseline-version: '1'`
- `table: flyway_schema_history`，`encoding: UTF-8`
- JPA `spring.jpa.hibernate.ddl-auto: none` 保持不变（表结构只由 Flyway / 手工 SQL 管理）。

启动时行为：
1. **已有业务表、没有 `flyway_schema_history` 的库**：Flyway 只创建 `flyway_schema_history` 并写入 `version=1`（`type=BASELINE`）记录，**跳过 `V1__baseline_schema.sql`**，不改动现有表结构与数据；随后仅执行版本号大于 1 的迁移（即 `V2` 及以上）。因此 `V1` 中包含的 `users.phone` 可空、`deleted_id` 等合并定义只用于新库初始化，老库若缺某项历史手工调整需单独核实。
2. **全新空库**：Flyway 不做 baseline，直接执行 `V1__baseline_schema.sql` 建表并写入 `version=1`（`type=SQL`）记录。
3. **已接入 Flyway 的库**：按 `flyway_schema_history` 顺序执行尚未执行且版本大于已应用版本的迁移脚本。

## 命名规范（后续新增脚本）
- 版本迁移：`V<版本号>__<下划线分隔描述>.sql`，例如 `V2__add_dataset_download_index.sql`。
  - 版本号单调递增（`V2`、`V3`…），**从 V2 开始，不要修改 V1**。
  - 分隔符是两个下划线 `__`，文件名中使用 ASCII 字母/数字/下划线，文件编码 UTF-8 无 BOM。
  - 文件内不要写 `CREATE DATABASE`、`USE <db>`、`SET NAMES` 或连接特定路径；MySQL 迁移只写当前库的 DDL/DML（Flyway 使用独立连接并在失败时按 MySQL DDL 行为处理）。
  - 迁移脚本与测试统一验证后再提交；脚本会在目标环境执行前先做校验。

## 严格禁止
- **禁止修改、重命名或删除任何已经被执行（或已合并进 main）的 `V*` 脚本**：Flyway 会校验 checksum，不一致会导致应用启动失败。修正请新增下一个 `V<n+1>__*.sql`。
- 迁移目录 `db/migration/` 内只放符合 `V*__*.sql` 命名的正式迁移脚本，不放 README 或历史手工 SQL（避免触发 Flyway 命名检查警告）。
- 历史手工脚本 `database/archive/2026-07-27_phone_optional.sql` 已归档出迁移目录，仅保留作历史参考，请勿手动在生产重复执行。
- 根目录 `database/` 下的 schema/migrations/seeds 保留为历史 SQL 归档；新增表结构变更一律在 `src/main/resources/db/migration/` 添加 `V2__*.sql` 及以上版本。

## 本地测试
`src/test/resources/application-test.yml` 中 `spring.flyway.enabled: false`，既有集成测试仍用 `schema-test.sql` 显式建表。
`FlywayBaselineMigrationTest` 使用独立 H2 内存库（MySQL 模式）直接验证 Flyway 空库执行 V1 与已有库 baseline 到 1 跳过 V1 的行为，不连接真实 MySQL，也不启动 Web 端口。
