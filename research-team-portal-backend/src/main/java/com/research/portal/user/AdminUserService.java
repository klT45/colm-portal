package com.research.portal.user;

import com.research.portal.user.dto.BulkCreateInternalUserItem;
import com.research.portal.user.dto.BulkCreateInternalUserRequest;
import com.research.portal.user.dto.BulkCreateInternalUserResponse;
import com.research.portal.user.dto.CreateInternalUserRequest;
import com.research.portal.user.dto.CreateInternalUserResponse;
import com.research.portal.user.dto.InternalUserDto;
import com.research.portal.user.dto.RegisteredUserDto;
import com.research.portal.user.dto.UpdateInternalUserRequest;
import com.research.portal.user.entity.RoleEntity;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.entity.UserProfileEntity;
import com.research.portal.user.repo.RoleRepository;
import com.research.portal.user.repo.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    // 并发安全：多个管理员请求可能同时读写该缓存（批量导入会一次写入多条）。
    private final Map<Long, String> temporaryPasswordStore = new ConcurrentHashMap<>();
    /** 批量导入时为每行开启独立事务，单行失败不回滚已成功的行。 */
    private final TransactionTemplate transactionTemplate;

    public AdminUserService(UserRepository userRepository,
                            RoleRepository roleRepository,
                            PasswordEncoder passwordEncoder,
                            PlatformTransactionManager transactionManager) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    @Transactional
    public CreateInternalUserResponse createInternalUser(CreateInternalUserRequest request) {
        String username = request.getUsername() == null ? null : request.getUsername().trim();
        String email = request.getEmail() == null ? null : request.getEmail().trim();
        // 手机号可选：未填写时存 NULL，唯一索引允许多行为 NULL。
        String phone = trimToNull(request.getPhone());

        if (userRepository.existsByUsernameIgnoreCaseAndDeletedId(username, UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.existsByEmailIgnoreCaseAndDeletedId(email, UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Email already exists");
        }
        if (phone != null && userRepository.existsByPhoneAndDeletedId(phone, UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Phone already exists");
        }

        RoleEntity internalRole = roleRepository.findByCode("internal")
                .orElseThrow(() -> new IllegalArgumentException("Role 'internal' not initialized"));

        String rawPassword = request.getPassword();
        String generatedPassword = null;
        if (rawPassword == null || rawPassword.isBlank()) {
            generatedPassword = generatePassword(12);
            rawPassword = generatedPassword;
        }

        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setEmail(email);
        user.setPhone(phone);
        user.setRealName(trimToNull(request.getRealName()));
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setStatus(1);
        user.getRoles().add(internalRole);

        UserProfileEntity profile = new UserProfileEntity();
        profile.setUser(user);

        profile.setCountry(defaultIfBlank(request.getCountry(), "China"));
        profile.setCountryIso(defaultIfBlank(request.getCountryIso(), "CN"));
        profile.setCity(defaultIfBlank(request.getCity(), "Guangzhou"));
        profile.setPostalCode(defaultIfBlank(request.getPostalCode(), "510000"));
        profile.setOrganization(defaultIfBlank(request.getOrganization(), "Internal"));
        profile.setOrganizationType(defaultIfBlank(request.getOrganizationType(), "03"));
        profile.setIdentityCode(defaultIfBlank(request.getIdentity(), "05"));
        profile.setResearchDirection(defaultIfBlank(request.getResearchDirection(), "Internal"));

        user.setProfile(profile);

        UserEntity saved = userRepository.save(user);

        CreateInternalUserResponse resp = new CreateInternalUserResponse();
        resp.setId(saved.getId());
        resp.setUsername(saved.getUsername());
        resp.setEmail(saved.getEmail());
        resp.setPhone(saved.getPhone());
        resp.setGeneratedPassword(generatedPassword);

        if (generatedPassword != null) {
            temporaryPasswordStore.put(saved.getId(), generatedPassword);
        } else {
            temporaryPasswordStore.put(saved.getId(), rawPassword);
        }

        return resp;
    }

    /**
     * 批量添加内部用户。
     *
     * 逐条处理并各自开启事务：某一行失败（邮箱重复、姓名为空等）只记录该行原因，
     * 不影响其他行落库。同一批次内的重复邮箱/用户名也会被判为失败。
     */
    public BulkCreateInternalUserResponse bulkCreateInternalUsers(BulkCreateInternalUserRequest request) {
        List<BulkCreateInternalUserItem> items = request.getItems();
        BulkCreateInternalUserResponse response = new BulkCreateInternalUserResponse();
        response.setTotalCount(items.size());

        // 批次内去重，避免同一份表格里重复的邮箱/用户名互相覆盖。
        Set<String> seenEmails = new HashSet<>();
        Set<String> seenUsernames = new HashSet<>();

        for (int i = 0; i < items.size(); i++) {
            BulkCreateInternalUserItem item = items.get(i);
            int rowNumber = item.getRowNumber() != null ? item.getRowNumber() : i + 1;

            String realName = trimToNull(item.getRealName());
            String email = trimToNull(item.getEmail());
            String username = trimToNull(item.getUsername());

            try {
                if (realName == null) {
                    throw new IllegalArgumentException("真实姓名不能为空");
                }
                if (email == null) {
                    throw new IllegalArgumentException("邮箱不能为空");
                }
                if (username == null) {
                    username = deriveUsernameFromEmail(email);
                }
                if (!seenEmails.add(email.toLowerCase(Locale.ROOT))) {
                    throw new IllegalArgumentException("本次导入中邮箱重复");
                }
                if (!seenUsernames.add(username.toLowerCase(Locale.ROOT))) {
                    throw new IllegalArgumentException("本次导入中用户名重复：" + username);
                }

                CreateInternalUserRequest single = new CreateInternalUserRequest();
                single.setUsername(username);
                single.setEmail(email);
                single.setRealName(realName);
                single.setPhone(trimToNull(item.getPhone()));
                single.setPassword(trimToNull(item.getPassword()));

                final CreateInternalUserRequest payload = single;
                CreateInternalUserResponse created = transactionTemplate.execute(status -> createInternalUser(payload));

                BulkCreateInternalUserResponse.Success success = new BulkCreateInternalUserResponse.Success();
                success.setRowNumber(rowNumber);
                success.setId(created.getId());
                success.setUsername(created.getUsername());
                success.setEmail(created.getEmail());
                success.setRealName(realName);
                // createInternalUser 仅在自动生成密码时回填 generatedPassword，
                // 显式指定密码时回显请求里的原值。
                success.setPassword(created.getGeneratedPassword() != null
                        ? created.getGeneratedPassword()
                        : payload.getPassword());
                response.getSucceeded().add(success);
            } catch (Exception e) {
                // 回滚掉批次内去重的占位，让后续同名行拿到一致的失败原因。
                if (email != null) {
                    seenEmails.remove(email.toLowerCase(Locale.ROOT));
                }
                if (username != null) {
                    seenUsernames.remove(username.toLowerCase(Locale.ROOT));
                }

                BulkCreateInternalUserResponse.Failure failure = new BulkCreateInternalUserResponse.Failure();
                failure.setRowNumber(rowNumber);
                failure.setRealName(realName);
                failure.setEmail(email);
                failure.setReason(resolveFailureReason(e));
                response.getFailed().add(failure);
            }
        }

        response.setSuccessCount(response.getSucceeded().size());
        response.setFailureCount(response.getFailed().size());
        return response;
    }

    private static String resolveFailureReason(Exception e) {
        String msg = e.getMessage();
        if (msg == null || msg.isBlank()) {
            return "导入失败：" + e.getClass().getSimpleName();
        }
        return switch (msg) {
            case "Username already exists" -> "用户名已存在";
            case "Email already exists" -> "邮箱已存在";
            case "Phone already exists" -> "手机号已存在";
            default -> msg;
        };
    }

    /** 邮箱前缀作为兜底用户名，仅保留字母数字及 . _ -，避免非法字符。 */
    private static String deriveUsernameFromEmail(String email) {
        String local = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
        String cleaned = local.trim().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9._-]", "");
        if (cleaned.isEmpty()) {
            throw new IllegalArgumentException("无法从邮箱推导用户名，请在表格中提供用户名列");
        }
        return cleaned.length() > 50 ? cleaned.substring(0, 50) : cleaned;
    }

    @Transactional(readOnly = true)
    public List<InternalUserDto> listInternalUsers() {
        return userRepository.findAllByDeletedId(UserEntity.NOT_DELETED).stream()
                .filter(this::isInternal)
                .map(this::toInternalUserDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public InternalUserDto getInternalUser(Long id) {
        UserEntity user = requireInternal(id);
        return toInternalUserDto(user);
    }

    /** 拥有 user 角色的公开注册用户（含注册时填写的资料字段）。 */
    @Transactional(readOnly = true)
    public List<RegisteredUserDto> listRegisteredUsers() {
        return userRepository.findAllByDeletedId(UserEntity.NOT_DELETED).stream()
                .filter(this::isRegistered)
                .map(this::toRegisteredUserDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public InternalUserDto updateInternalUser(Long id, UpdateInternalUserRequest request) {
        UserEntity user = requireInternal(id);

        if (request.getUsername() != null && !request.getUsername().isBlank()) {
            String newUsername = request.getUsername().trim();
            if (!newUsername.equalsIgnoreCase(user.getUsername()) &&
                    userRepository.existsByUsernameIgnoreCaseAndDeletedId(newUsername, UserEntity.NOT_DELETED)) {
                throw new IllegalArgumentException("Username already exists");
            }
            user.setUsername(newUsername);
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String newEmail = request.getEmail().trim();
            if (!newEmail.equalsIgnoreCase(user.getEmail()) &&
                    userRepository.existsByEmailIgnoreCaseAndDeletedId(newEmail, UserEntity.NOT_DELETED)) {
                throw new IllegalArgumentException("Email already exists");
            }
            user.setEmail(newEmail);
        }

        // 手机号可选：传空字符串表示清空绑定，传 null 表示不改动。
        if (request.getPhone() != null) {
            String newPhone = trimToNull(request.getPhone());
            if (newPhone != null
                    && !newPhone.equals(user.getPhone())
                    && userRepository.existsByPhoneAndDeletedId(newPhone, UserEntity.NOT_DELETED)) {
                throw new IllegalArgumentException("Phone already exists");
            }
            user.setPhone(newPhone);
        }

        if (request.getRealName() != null) {
            user.setRealName(trimToNull(request.getRealName()));
        }

        if (request.getStatus() != null) {
            user.setStatus(request.getStatus());
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            String newPassword = request.getPassword();
            user.setPasswordHash(passwordEncoder.encode(newPassword));
            temporaryPasswordStore.put(id, newPassword);
        }

        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            Set<RoleEntity> newRoles = request.getRoles().stream()
                    .map(roleCode -> roleRepository.findByCode(roleCode)
                            .orElseThrow(() -> new IllegalArgumentException("Role not found: " + roleCode)))
                    .collect(Collectors.toSet());
            user.setRoles(newRoles);
        }

        UserEntity saved = userRepository.save(user);
        return toInternalUserDto(saved);
    }

    @Transactional
    public void deleteInternalUser(Long id) {
        softDelete(requireInternal(id));
    }

    @Transactional
    public void setRegisteredEnabled(Long id, boolean enabled) {
        UserEntity user = requireRegistered(id);
        user.setStatus(enabled ? 1 : 0);
    }

    @Transactional
    public void deleteRegisteredUser(Long id) {
        softDelete(requireRegistered(id));
    }

    private boolean isInternal(UserEntity user) {
        return user.getRoles().stream().anyMatch(role -> "internal".equals(role.getCode()) || "admin".equals(role.getCode()));
    }

    private boolean isRegistered(UserEntity user) {
        return !isInternal(user) && user.getRoles().stream().anyMatch(role -> "user".equals(role.getCode()));
    }

    private UserEntity requireInternal(Long id) {
        return userRepository.findByIdAndDeletedId(id, UserEntity.NOT_DELETED)
                .filter(this::isInternal)
                .orElseThrow(() -> new IllegalArgumentException("Internal user not found"));
    }

    private UserEntity requireRegistered(Long id) {
        return userRepository.findByIdAndDeletedId(id, UserEntity.NOT_DELETED)
                .filter(this::isRegistered)
                .orElseThrow(() -> new IllegalArgumentException("Registered user not found"));
    }

    private void softDelete(UserEntity user) {
        user.setDeletedId(user.getId());
        user.setStatus(0);
        userRepository.save(user);
        temporaryPasswordStore.remove(user.getId());
    }

    @Transactional(readOnly = true)
    public String getUserPassword(Long id) {
        requireInternal(id);

        String storedPassword = temporaryPasswordStore.get(id);
        if (storedPassword != null) {
            return storedPassword;
        }

        return "[已加密，无法显示原始密码。如需查看，请重置用户密码。]";
    }

    private InternalUserDto toInternalUserDto(UserEntity user) {
        InternalUserDto dto = new InternalUserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRealName(user.getRealName());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setStatus(user.getStatus());
        dto.setRoles(user.getRoles().stream()
                .map(RoleEntity::getCode)
                .collect(Collectors.toSet()));
        dto.setLastLoginAt(user.getLastLoginAt());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    private RegisteredUserDto toRegisteredUserDto(UserEntity user) {
        RegisteredUserDto dto = new RegisteredUserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRealName(user.getRealName());
        dto.setStatus(user.getStatus());
        dto.setRoles(user.getRoles().stream()
                .map(RoleEntity::getCode)
                .collect(Collectors.toSet()));
        dto.setCreatedAt(user.getCreatedAt());
        dto.setLastLoginAt(user.getLastLoginAt());

        UserProfileEntity profile = user.getProfile();
        if (profile != null) {
            dto.setCountry(profile.getCountry());
            dto.setCountryIso(profile.getCountryIso());
            dto.setCity(profile.getCity());
            dto.setOrganization(profile.getOrganization());
            dto.setOrganizationType(profile.getOrganizationType());
            dto.setIdentityCode(profile.getIdentityCode());
            dto.setResearchDirection(profile.getResearchDirection());
            dto.setProfileUpdatedAt(profile.getUpdatedAt());
        }
        return dto;
    }

    private static String defaultIfBlank(String value, String defaultValue) {
        if (value == null) return defaultValue;
        String v = value.trim();
        return v.isEmpty() ? defaultValue : v;
    }

    /** 去空格后为空则返回 null，用于可选字段落库（避免写入空字符串撞唯一索引）。 */
    private static String trimToNull(String value) {
        if (value == null) return null;
        String v = value.trim();
        return v.isEmpty() ? null : v;
    }

    private static String generatePassword(int length) {
        final String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(alphabet.charAt(random.nextInt(alphabet.length())));
        }
        return sb.toString();
    }
}
