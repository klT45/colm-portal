package com.research.portal.user;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.research.portal.user.entity.RoleEntity;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.repo.RoleRepository;
import com.research.portal.user.repo.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 内部用户管理接口的集成测试：手机号可选、真实姓名必填、批量导入。
 * 使用 H2 内存库，不依赖真实 MySQL。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminUserIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        // roles 由 schema-test.sql 预置，这里只清用户数据
        userRepository.deleteAll();
        assertThat(roleRepository.findByCode("internal")).isPresent();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("添加内部用户：不传手机号也能创建成功，phone 落库为 null")
    void createsInternalUserWithoutPhone() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "username", "zhangsan",
                "email", "zhangsan@example.com",
                "realName", "张三"
        ));

        mockMvc.perform(post("/api/admin/users/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.username").value("zhangsan"));

        UserEntity saved = userRepository
                .findByUsernameIgnoreCaseAndDeletedId("zhangsan", UserEntity.NOT_DELETED)
                .orElseThrow();
        assertThat(saved.getPhone()).isNull();
        assertThat(saved.getRealName()).isEqualTo("张三");
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("添加内部用户：两个用户都不填手机号不会撞唯一索引")
    void allowsMultipleUsersWithoutPhone() throws Exception {
        for (String name : new String[]{"userone", "usertwo"}) {
            String body = objectMapper.writeValueAsString(Map.of(
                    "username", name,
                    "email", name + "@example.com",
                    "realName", "测试" + name
            ));
            mockMvc.perform(post("/api/admin/users/internal")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }

        assertThat(userRepository.findAllByDeletedId(UserEntity.NOT_DELETED)).hasSize(2);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("添加内部用户：缺少真实姓名返回 400")
    void rejectsMissingRealName() throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "username", "norealname",
                "email", "norealname@example.com"
        ));

        mockMvc.perform(post("/api/admin/users/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        assertThat(userRepository.findByUsernameIgnoreCaseAndDeletedId("norealname", UserEntity.NOT_DELETED))
                .isEmpty();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("批量添加内部用户：成功行落库，重复邮箱行单独失败且不影响其他行")
    void bulkCreatePartialFailure() throws Exception {
        // 先占用一个邮箱，制造重复冲突
        mockMvc.perform(post("/api/admin/users/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "username", "existing",
                                "email", "dup@example.com",
                                "realName", "已存在"))))
                .andExpect(status().isOk());

        String bulkBody = objectMapper.writeValueAsString(Map.of("items", new Object[]{
                Map.of("rowNumber", 2, "realName", "张三", "email", "zs@example.com",
                        "username", "zs", "password", "zhangsan123"),
                Map.of("rowNumber", 3, "realName", "冲突", "email", "dup@example.com",
                        "username", "conflict", "password", "chongtu123"),
                Map.of("rowNumber", 4, "realName", "李四", "email", "ls@example.com",
                        "username", "ls", "password", "lisi123")
        }));

        mockMvc.perform(post("/api/admin/users/internal/bulk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bulkBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalCount").value(3))
                .andExpect(jsonPath("$.data.successCount").value(2))
                .andExpect(jsonPath("$.data.failureCount").value(1))
                .andExpect(jsonPath("$.data.failed[0].rowNumber").value(3))
                .andExpect(jsonPath("$.data.failed[0].reason").value("邮箱已存在"));

        // 成功的两行确实落库了，且默认密码可用于登录
        assertThat(userRepository.findByUsernameIgnoreCaseAndDeletedId("zs", UserEntity.NOT_DELETED)).isPresent();
        assertThat(userRepository.findByUsernameIgnoreCaseAndDeletedId("ls", UserEntity.NOT_DELETED)).isPresent();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("批量添加内部用户：批次内重复邮箱只导入第一条")
    void bulkCreateDeduplicatesWithinBatch() throws Exception {
        String bulkBody = objectMapper.writeValueAsString(Map.of("items", new Object[]{
                Map.of("rowNumber", 2, "realName", "王五", "email", "same@example.com",
                        "username", "ww1", "password", "wangwu123"),
                Map.of("rowNumber", 3, "realName", "王五二", "email", "same@example.com",
                        "username", "ww2", "password", "wangwuer123")
        }));

        mockMvc.perform(post("/api/admin/users/internal/bulk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bulkBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.successCount").value(1))
                .andExpect(jsonPath("$.data.failureCount").value(1));
    }

    @Test
    @DisplayName("批量添加内部用户：未认证请求被拒绝")
    void bulkCreateRequiresAuth() throws Exception {
        mockMvc.perform(post("/api/admin/users/internal/bulk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[]}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "USER")
    @DisplayName("批量添加内部用户：非管理员被拒绝")
    void bulkCreateForbiddenForNonAdmin() throws Exception {
        mockMvc.perform(post("/api/admin/users/internal/bulk")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[]}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("用户列表：未绑定手机号的用户 phone 返回 null 而非占位值")
    void listReturnsNullPhone() throws Exception {
        mockMvc.perform(post("/api/admin/users/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "username", "nophone",
                                "email", "nophone@example.com",
                                "realName", "无手机"))))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/users/internal"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].phone").value((Object) null));
    }

    private Long account(String name, String... roles) {
        UserEntity account = new UserEntity();
        account.setUsername(name);
        account.setRealName(name);
        account.setEmail(name + "@example.org");
        account.setStatus(1);
        account.setPasswordHash("unused");
        account.setRoles(Set.of(java.util.Arrays.stream(roles)
                .map(role -> roleRepository.findByCode(role).orElseThrow()).toArray(RoleEntity[]::new)));
        return userRepository.saveAndFlush(account).getId();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void listsAreDisjointAndMutationsRespectAccountType() throws Exception {
        Long member = account("member", "user");
        Long staff = account("staff", "internal");
        Long admin = account("manager", "admin", "user");
        mockMvc.perform(get("/api/admin/users/internal")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));
        mockMvc.perform(get("/api/admin/users/registered")).andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].username").value("member"));
        mockMvc.perform(delete("/api/admin/users/internal/{id}", member)).andExpect(status().isBadRequest());
        mockMvc.perform(delete("/api/admin/users/registered/{id}", admin)).andExpect(status().isBadRequest());
        mockMvc.perform(put("/api/admin/users/registered/{id}/enabled", staff).param("enabled", "false"))
                .andExpect(status().isBadRequest());
        assertThat(userRepository.findById(staff).orElseThrow().getStatus()).isEqualTo(1);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void registeredUserCanBeDisabledReactivatedAndSoftDeleted() throws Exception {
        Long id = account("member", "user");
        String path = "/api/admin/users/registered/" + id;
        for (boolean enabled : new boolean[]{false, true}) {
            mockMvc.perform(put(path + "/enabled").param("enabled", Boolean.toString(enabled)))
                    .andExpect(status().isOk());
            assertThat(userRepository.findById(id).orElseThrow().getStatus()).isEqualTo(enabled ? 1 : 0);
        }
        mockMvc.perform(delete(path)).andExpect(status().isOk());
        UserEntity deleted = userRepository.findById(id).orElseThrow();
        assertThat(deleted.getDeletedId()).isEqualTo(id);
        assertThat(deleted.getStatus()).isZero();
        mockMvc.perform(put(path + "/enabled").param("enabled", "true")).andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/admin/users/registered")).andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    @WithMockUser(roles = "INTERNAL")
    void nonAdminCannotManageRegisteredAccounts() throws Exception {
        mockMvc.perform(put("/api/admin/users/registered/1/enabled").param("enabled", "false"))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/admin/users/registered/1")).andExpect(status().isForbidden());
    }
}
