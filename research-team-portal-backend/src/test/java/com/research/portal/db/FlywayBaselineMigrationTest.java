package com.research.portal.db;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.output.MigrateResult;
import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.PropertySource;
import org.springframework.core.io.ClassPathResource;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 仅使用独立 H2 内存库验证 Flyway 配置与 V1 基线脚本，不连接真实 MySQL，也不启动 Web 容器。
 */
class FlywayBaselineMigrationTest {

    private static final Set<String> EXPECTED_TABLES = Set.of(
            "roles", "users", "user_profiles", "user_roles",
            "page_layouts", "page_contents",
            "datasets", "keywords", "dataset_keywords", "variables",
            "doc_type", "doc", "software",
            "feedbacks", "meeting_notices",
            "model", "model_file",
            "publications", "research_project", "team_members",
            "t_curriculum", "t_curriculum_details", "t_curriculum_work",
            "t_register_info", "training_assignment_submissions",
            "mail_templates", "site_mails"
    );

    @Test
    @DisplayName("application.yml 的 spring.flyway 配置正确且 ddl-auto 维持 none")
    void applicationYmlHasExpectedFlywaySettings() throws Exception {
        List<PropertySource<?>> sources = new YamlPropertySourceLoader()
                .load("application.yml", new ClassPathResource("application.yml"));
        PropertySource<?> ps = sources.get(0);

        assertThat(ps.getProperty("spring.flyway.enabled")).isEqualTo(Boolean.TRUE);
        assertThat(ps.getProperty("spring.flyway.locations")).isEqualTo("classpath:db/migration");
        assertThat(ps.getProperty("spring.flyway.baseline-on-migrate")).isEqualTo(Boolean.TRUE);
        assertThat(String.valueOf(ps.getProperty("spring.flyway.baseline-version"))).isEqualTo("1");
        assertThat(ps.getProperty("spring.flyway.table")).isEqualTo("flyway_schema_history");
        assertThat(ps.getProperty("spring.jpa.hibernate.ddl-auto")).isEqualTo("none");
        assertThat(String.valueOf(ps.getProperty("spring.datasource.url"))).startsWith("${DB_URL:jdbc:mysql://localhost:3306/");
    }

    @Test
    @DisplayName("V1 文件为 UTF-8 无 BOM 且中文内容正常")
    void v1ScriptIsUtf8WithoutBomAndContainsChinese() throws Exception {
        byte[] bytes;
        try (InputStream in = new ClassPathResource("db/migration/V1__baseline_schema.sql").getInputStream()) {
            bytes = in.readAllBytes();
        }
        assertThat(bytes.length).isGreaterThan(0);
        assertThat((bytes[0] & 0xFF) == 0xEF && (bytes[1] & 0xFF) == 0xBB && (bytes[2] & 0xFF) == 0xBF)
                .as("V1 SQL 不应包含 UTF-8 BOM")
                .isFalse();
        String sql = new String(bytes, StandardCharsets.UTF_8);
        assertThat(sql).contains("培训课程作业提交表", "授课形式", "角色表");
        assertThat(sql).doesNotContain("\uFFFD");
    }

    @Test
    @DisplayName("全新空库：Flyway 执行 V1 建全部表，二次执行幂等")
    void emptyDatabaseRunsV1AndCreatesAllTables() throws Exception {
        JdbcDataSource ds = h2DataSource("flyway_empty_" + shortId());
        Flyway flyway = flyway(ds);

        MigrateResult first = flyway.migrate();
        assertThat(first.success).isTrue();
        assertThat(first.migrationsExecuted).isEqualTo(1);
        flyway.validate();

        try (Connection conn = ds.getConnection()) {
            assertThat(historyRows(conn)).hasSize(1);
            try (ResultSet rs = conn.createStatement().executeQuery(
                    "SELECT version, type, script, success FROM flyway_schema_history WHERE version = '1'")) {
                assertThat(rs.next()).isTrue();
                assertThat(rs.getString("version")).isEqualTo("1");
                assertThat(rs.getString("type")).isEqualTo("SQL");
                assertThat(rs.getString("script")).isEqualTo("V1__baseline_schema.sql");
                assertThat(rs.getBoolean("success")).isTrue();
            }

            for (String table : EXPECTED_TABLES) {
                assertThat(tableExists(conn, table)).as("表 %s 应存在", table).isTrue();
            }

            // 核实 database/migrations 与实体补充的后加列已进入基线
            assertThat(columnExists(conn, "users", "deleted_id")).isTrue();
            assertThat(columnNullable(conn, "users", "phone")).isEqualTo("YES");
            for (String col : List.of("c_delivery_format", "c_target_audience", "c_main_content",
                    "c_learning_tasks", "c_fee_description", "c_admission_notice")) {
                assertThat(columnExists(conn, "t_curriculum", col)).as("t_curriculum.%s", col).isTrue();
            }
            for (String col : List.of("cf_original_name", "cf_content_type", "cf_file_size")) {
                assertThat(columnExists(conn, "t_curriculum_work", col)).as("t_curriculum_work.%s", col).isTrue();
            }
            for (String col : List.of("r_user_id", "r_affiliation", "r_research_experience", "r_review_at")) {
                assertThat(columnExists(conn, "t_register_info", col)).as("t_register_info.%s", col).isTrue();
            }

            try (ResultSet rs = conn.createStatement().executeQuery(
                    "SELECT COUNT(*) FROM roles WHERE code IN ('user', 'internal', 'admin')")) {
                assertThat(rs.next()).isTrue();
                assertThat(rs.getInt(1)).isEqualTo(3);
            }
        }

        MigrateResult second = flyway.migrate();
        assertThat(second.migrationsExecuted).isZero();
    }

    @Test
    @DisplayName("已有表但无 history 的库：只写入 version=1 baseline，跳过 V1 且不动现有数据")
    void existingDatabaseBaselinesWithoutRunningV1() throws Exception {
        JdbcDataSource ds = h2DataSource("flyway_existing_" + shortId());
        try (Connection conn = ds.getConnection(); Statement st = conn.createStatement()) {
            st.execute("CREATE TABLE users (id BIGINT PRIMARY KEY, username VARCHAR(50) NOT NULL, phone VARCHAR(32) NOT NULL)");
            st.execute("INSERT INTO users (id, username, phone) VALUES (1, 'legacy_user', '13800000000')");
            st.execute("CREATE TABLE legacy_only_table (id INT PRIMARY KEY)");
        }

        Flyway flyway = flyway(ds);
        MigrateResult result = flyway.migrate();
        assertThat(result.success).isTrue();

        try (Connection conn = ds.getConnection()) {
            List<String> history = historyRows(conn);
            assertThat(history).hasSize(1);
            try (ResultSet rs = conn.createStatement().executeQuery(
                    "SELECT version, type, success FROM flyway_schema_history WHERE version IS NOT NULL")) {
                assertThat(rs.next()).isTrue();
                assertThat(rs.getString("version")).isEqualTo("1");
                assertThat(rs.getString("type")).isEqualTo("BASELINE");
                assertThat(rs.getBoolean("success")).isTrue();
            }

            // V1 被跳过：未在现有 users 上加列、未新建 V1 的其它业务表，原有数据保持不变
            assertThat(columnExists(conn, "users", "deleted_id")).isFalse();
            assertThat(tableExists(conn, "mail_templates")).isFalse();
            assertThat(tableExists(conn, "t_curriculum")).isFalse();
            try (ResultSet rs = conn.createStatement().executeQuery(
                    "SELECT username, phone FROM users WHERE id = 1")) {
                assertThat(rs.next()).isTrue();
                assertThat(rs.getString(1)).isEqualTo("legacy_user");
                assertThat(rs.getString(2)).isEqualTo("13800000000");
            }
        }
        flyway.validate();
    }

    private Flyway flyway(JdbcDataSource ds) {
        return Flyway.configure()
                .dataSource(ds)
                .locations("classpath:db/migration")
                .baselineOnMigrate(true)
                .baselineVersion("1")
                .table("flyway_schema_history")
                .encoding("UTF-8")
                .load();
    }

    private JdbcDataSource h2DataSource(String name) {
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:" + name
                + ";MODE=MySQL;DATABASE_TO_LOWER=TRUE;NON_KEYWORDS=YEAR,VALUE;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE");
        ds.setUser("sa");
        ds.setPassword("");
        return ds;
    }

    private String shortId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    private List<String> historyRows(Connection conn) throws Exception {
        List<String> rows = new ArrayList<>();
        try (ResultSet rs = conn.createStatement().executeQuery(
                "SELECT version, type, script FROM flyway_schema_history WHERE version IS NOT NULL ORDER BY installed_rank")) {
            while (rs.next()) {
                rows.add(rs.getString(1) + "|" + rs.getString(2) + "|" + rs.getString(3));
            }
        }
        return rows;
    }

    private boolean tableExists(Connection conn, String table) throws Exception {
        DatabaseMetaData md = conn.getMetaData();
        try (ResultSet rs = md.getTables(conn.getCatalog(), null, table.toLowerCase(), new String[]{"TABLE"})) {
            while (rs.next()) {
                if (table.equalsIgnoreCase(rs.getString("TABLE_NAME"))) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean columnExists(Connection conn, String table, String column) throws Exception {
        try (PreparedStatement ps = conn.prepareStatement("SELECT " + column + " FROM " + table + " WHERE 1 = 0")) {
            ps.executeQuery();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private String columnNullable(Connection conn, String table, String column) throws Exception {
        DatabaseMetaData md = conn.getMetaData();
        try (ResultSet rs = md.getColumns(conn.getCatalog(), null, table.toLowerCase(), column.toLowerCase())) {
            while (rs.next()) {
                if (table.equalsIgnoreCase(rs.getString("TABLE_NAME"))
                        && column.equalsIgnoreCase(rs.getString("COLUMN_NAME"))) {
                    return rs.getString("IS_NULLABLE");
                }
            }
        }
        throw new IllegalStateException("Column not found: " + table + "." + column);
    }
}
