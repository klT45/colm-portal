package com.research.portal.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.research.portal.user.entity.RoleEntity;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.entity.UserProfileEntity;
import com.research.portal.user.repo.RoleRepository;
import com.research.portal.user.repo.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.lang.reflect.Field;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 邮箱验证码找回密码的集成测试。
 *
 * 测试环境未配置 spring.mail.host，走「不发信 + 验证码写日志」的兜底路径；
 * 测试通过反射取出内存中的验证码哈希来构造正确/错误的验证码输入。
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PasswordResetIntegrationTest {

    private static final String EMAIL = "reset-me@example.com";
    private static final String OLD_PASSWORD = "OldPassw0rd!";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private PasswordResetService passwordResetService;

    @BeforeEach
    void setUp() throws Exception {
        clearChallenges();
        userRepository.deleteAll();

        // roles 由 schema-test.sql 预置
        RoleEntity role = roleRepository.findByCode("user").orElseThrow();

        UserEntity user = new UserEntity();
        user.setUsername("resetme");
        user.setEmail(EMAIL);
        user.setPhone(null);
        user.setRealName("待重置");
        user.setPasswordHash(passwordEncoder.encode(OLD_PASSWORD));
        user.setStatus(1);
        user.getRoles().add(role);

        UserProfileEntity profile = new UserProfileEntity();
        profile.setUser(user);
        profile.setCountry("China");
        profile.setCountryIso("CN");
        profile.setCity("Guangzhou");
        profile.setPostalCode("510000");
        profile.setOrganization("Internal");
        profile.setOrganizationType("03");
        profile.setIdentityCode("05");
        profile.setResearchDirection("Internal");
        user.setProfile(profile);

        userRepository.save(user);
    }

    @Test
    @DisplayName("发送验证码：已注册邮箱返回成功，并生成一条待校验的验证码")
    void sendsCodeForRegisteredEmail() throws Exception {
        mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", EMAIL))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                // 测试环境未配 SMTP，应如实告知前端未发信
                .andExpect(jsonPath("$.data.mailConfigured").value(false))
                .andExpect(jsonPath("$.data.expiresInMinutes").value(10));

        assertThat(challengeCount()).isEqualTo(1);
    }

    @Test
    @DisplayName("发送验证码：未注册邮箱同样返回成功且不生成验证码（防邮箱枚举）")
    void doesNotRevealUnregisteredEmail() throws Exception {
        mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "nobody@example.com"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.mailConfigured").value(false));

        assertThat(challengeCount()).isZero();
    }

    @Test
    @DisplayName("重置密码：正确验证码可改密，旧密码失效、新密码可登录")
    void resetsPasswordWithValidCode() throws Exception {
        String code = requestCodeAndRecover();
        String newPassword = "BrandNewPass123";

        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", EMAIL, "code", code, "newPassword", newPassword))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        UserEntity updated = userRepository
                .findByEmailIgnoreCaseAndDeletedId(EMAIL, UserEntity.NOT_DELETED).orElseThrow();
        assertThat(passwordEncoder.matches(newPassword, updated.getPasswordHash())).isTrue();
        assertThat(passwordEncoder.matches(OLD_PASSWORD, updated.getPasswordHash())).isFalse();

        // 新密码可以真正登录
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "username", "resetme", "password", newPassword))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").exists());

        // 验证码一次性：用过即失效
        assertThat(challengeCount()).isZero();
    }

    @Test
    @DisplayName("重置密码：错误验证码被拒绝，密码保持不变")
    void rejectsWrongCode() throws Exception {
        String code = requestCodeAndRecover();
        String wrongCode = code.equals("000000") ? "111111" : "000000";

        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", EMAIL, "code", wrongCode, "newPassword", "SomeNewPass123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        UserEntity unchanged = userRepository
                .findByEmailIgnoreCaseAndDeletedId(EMAIL, UserEntity.NOT_DELETED).orElseThrow();
        assertThat(passwordEncoder.matches(OLD_PASSWORD, unchanged.getPasswordHash())).isTrue();
    }

    @Test
    @DisplayName("重置密码：连续错误达上限后验证码作废")
    void invalidatesCodeAfterTooManyFailures() throws Exception {
        String code = requestCodeAndRecover();
        String wrongCode = code.equals("000000") ? "111111" : "000000";

        // 测试配置 max-verify-attempts = 3
        for (int i = 0; i < 3; i++) {
            mockMvc.perform(post("/api/auth/password/reset")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "email", EMAIL, "code", wrongCode, "newPassword", "SomeNewPass123"))))
                    .andExpect(status().isBadRequest());
        }

        assertThat(challengeCount()).isZero();

        // 即便此时提交正确验证码也不再有效
        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", EMAIL, "code", code, "newPassword", "SomeNewPass123"))))
                .andExpect(status().isBadRequest());

        UserEntity unchanged = userRepository
                .findByEmailIgnoreCaseAndDeletedId(EMAIL, UserEntity.NOT_DELETED).orElseThrow();
        assertThat(passwordEncoder.matches(OLD_PASSWORD, unchanged.getPasswordHash())).isTrue();
    }

    @Test
    @DisplayName("重置密码：新密码过短返回 400")
    void rejectsShortPassword() throws Exception {
        String code = requestCodeAndRecover();

        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", EMAIL, "code", code, "newPassword", "short"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("重置密码：没有申请过验证码时直接重置被拒绝")
    void rejectsResetWithoutRequest() throws Exception {
        mockMvc.perform(post("/api/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", EMAIL, "code", "123456", "newPassword", "SomeNewPass123"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("发送验证码：邮箱格式非法返回 400")
    void rejectsInvalidEmailFormat() throws Exception {
        mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "not-an-email"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("找回密码接口无需登录即可访问")
    void forgotPasswordIsPublic() throws Exception {
        mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", EMAIL))))
                .andExpect(status().isOk());
    }

    /**
     * 申请验证码，并用暴力枚举 6 位数字反解出明文验证码。
     *
     * 服务端只存 SHA-256(email + ":" + code)，测试不该给生产代码开后门，
     * 因此这里用 10^6 次哈希比对反推——这本身也验证了「内存里没有明文验证码」。
     */
    private String requestCodeAndRecover() throws Exception {
        mockMvc.perform(post("/api/auth/password/forgot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", EMAIL))))
                .andExpect(status().isOk());

        String storedHash = challengeHash();
        assertThat(storedHash).isNotNull();
        // 存的必须是哈希，不能是 6 位明文
        assertThat(storedHash).hasSize(64);

        for (int i = 0; i < 1_000_000; i++) {
            String candidate = String.format("%06d", i);
            if (sha256Hex(EMAIL + ":" + candidate).equals(storedHash)) {
                return candidate;
            }
        }
        throw new AssertionError("未能反解出验证码，说明哈希算法与预期不一致");
    }

    private static String sha256Hex(String input) throws Exception {
        java.security.MessageDigest digest = java.security.MessageDigest.getInstance("SHA-256");
        byte[] out = digest.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder(out.length * 2);
        for (byte b : out) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    /**
     * PasswordResetService 带 @Transactional，注入的是 Spring 代理，
     * 直接反射代理实例拿不到字段值，需先解包出目标对象。
     */
    @SuppressWarnings("unchecked")
    private Map<String, Object> challenges() throws Exception {
        Object target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(passwordResetService);
        Field field = PasswordResetService.class.getDeclaredField("challenges");
        field.setAccessible(true);
        return (Map<String, Object>) field.get(target);
    }

    private int challengeCount() throws Exception {
        return challenges().size();
    }

    private void clearChallenges() throws Exception {
        challenges().clear();
    }

    private String challengeHash() throws Exception {
        Optional<Object> first = challenges().values().stream().findFirst();
        if (first.isEmpty()) return null;
        Object challenge = first.get();
        Field hashField = challenge.getClass().getDeclaredField("codeHash");
        hashField.setAccessible(true);
        return (String) hashField.get(challenge);
    }
}
