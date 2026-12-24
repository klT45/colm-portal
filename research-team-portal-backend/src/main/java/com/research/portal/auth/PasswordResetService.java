package com.research.portal.auth;

import com.research.portal.auth.dto.ForgotPasswordResponse;
import com.research.portal.auth.dto.ResetPasswordRequest;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.repo.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 邮箱验证码找回密码。
 *
 * 安全设计：
 *   - 不泄露邮箱是否已注册：无论邮箱存在与否，发送接口都返回相同结果，仅对已注册邮箱真正发信。
 *   - 验证码只保存哈希，不留明文，避免内存快照/日志泄露后可直接重置他人密码。
 *   - 限流：同一邮箱在 resendIntervalSeconds 内重复请求直接复用节流，不再发信。
 *   - 防爆破：单个验证码校验失败达 maxVerifyAttempts 次即作废，需重新获取。
 *   - 验证码一次性：重置成功后立即失效。
 *
 * 存储：验证码为短时效（默认 10 分钟）一次性凭据，与现有 AdminUserService.temporaryPasswordStore
 * 保持一致的内存存储方案，不引入新表。代价是后端重启或多实例部署时验证码失效——单实例部署下
 * 可接受；若将来横向扩容，需替换为 Redis 或数据库表。
 */
@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetMailSender mailSender;
    private final PasswordResetProperties properties;

    /** key 为小写邮箱。 */
    private final Map<String, ResetChallenge> challenges = new ConcurrentHashMap<>();

    public PasswordResetService(UserRepository userRepository,
                                PasswordEncoder passwordEncoder,
                                PasswordResetMailSender mailSender,
                                PasswordResetProperties properties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.properties = properties;
    }

    private static final class ResetChallenge {
        private final String codeHash;
        private final Instant expiresAt;
        private final Instant createdAt;
        private int failedAttempts;

        private ResetChallenge(String codeHash, Instant createdAt, Instant expiresAt) {
            this.codeHash = codeHash;
            this.createdAt = createdAt;
            this.expiresAt = expiresAt;
        }

        private boolean isExpired(Instant now) {
            return now.isAfter(expiresAt);
        }
    }

    /**
     * 发送找回密码验证码。
     *
     * 邮箱未注册时同样返回成功（不发信），以防邮箱枚举。
     */
    @Transactional(readOnly = true)
    public ForgotPasswordResponse sendVerificationCode(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        Instant now = Instant.now();

        purgeExpired(now);

        ForgotPasswordResponse response =
                new ForgotPasswordResponse(mailSender.isMailConfigured(), properties.getCodeTtlMinutes());

        Optional<UserEntity> userOpt =
                userRepository.findByEmailIgnoreCaseAndDeletedId(email, UserEntity.NOT_DELETED);

        // 邮箱未注册 / 账号被禁用：静默返回，不发信、不报错。
        if (userOpt.isEmpty() || userOpt.get().getStatus() == null || userOpt.get().getStatus() != 1) {
            log.info("找回密码请求指向未注册或已禁用的邮箱，已忽略。email={}", email);
            return response;
        }

        // 限流：间隔内重复请求不再发信，但对外表现与正常发送一致。
        ResetChallenge existing = challenges.get(email);
        if (existing != null
                && !existing.isExpired(now)
                && now.isBefore(existing.createdAt.plusSeconds(properties.getResendIntervalSeconds()))) {
            log.info("找回密码验证码发送过于频繁，已跳过本次发信。email={}", email);
            return response;
        }

        String code = generateCode();
        challenges.put(email, new ResetChallenge(
                hashCode(email, code),
                now,
                now.plusSeconds(properties.getCodeTtlMinutes() * 60)));

        try {
            mailSender.sendVerificationCode(email, code);
        } catch (RuntimeException e) {
            // 发信失败就丢掉这次的验证码，否则限流会把用户的重试也挡掉。
            challenges.remove(email);
            throw e;
        }
        return response;
    }

    /** 校验验证码并重置密码。 */
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String email = normalizeEmail(request.getEmail());
        Instant now = Instant.now();

        purgeExpired(now);

        ResetChallenge challenge = challenges.get(email);
        if (challenge == null || challenge.isExpired(now)) {
            challenges.remove(email);
            throw new IllegalArgumentException("验证码已过期或不存在，请重新获取");
        }

        boolean matches = MessageDigest.isEqual(
                challenge.codeHash.getBytes(java.nio.charset.StandardCharsets.UTF_8),
                hashCode(email, request.getCode()).getBytes(java.nio.charset.StandardCharsets.UTF_8));

        if (!matches) {
            // 防爆破：失败累计到上限即作废该验证码。
            synchronized (challenge) {
                challenge.failedAttempts++;
                if (challenge.failedAttempts >= properties.getMaxVerifyAttempts()) {
                    challenges.remove(email);
                    log.warn("找回密码验证码连续校验失败达上限，已作废。email={}", email);
                    throw new IllegalArgumentException("验证码错误次数过多，请重新获取验证码");
                }
            }
            throw new IllegalArgumentException("验证码不正确");
        }

        UserEntity user = userRepository.findByEmailIgnoreCaseAndDeletedId(email, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new IllegalArgumentException("验证码已过期或不存在，请重新获取"));

        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new IllegalArgumentException("该账号已被禁用，请联系管理员");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // 一次性：用掉即失效。
        challenges.remove(email);
        log.info("用户已通过邮箱验证码重置密码。userId={}, email={}", user.getId(), email);
    }

    private void purgeExpired(Instant now) {
        challenges.entrySet().removeIf(entry -> entry.getValue().isExpired(now));
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    /** 6 位数字验证码，使用 SecureRandom。 */
    private static String generateCode() {
        return String.format("%06d", RANDOM.nextInt(1_000_000));
    }

    /**
     * 用 bcrypt 之外的方式存储验证码摘要即可（验证码本身高熵、短时效），
     * 这里用 SHA-256(email + ":" + code)，比对时走 MessageDigest.isEqual 做定长时间比较。
     */
    private static String hashCode(String email, String code) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] out = digest.digest((email + ":" + code).getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(out.length * 2);
            for (byte b : out) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
