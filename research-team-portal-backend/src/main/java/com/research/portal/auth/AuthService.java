package com.research.portal.auth;

import com.research.portal.auth.dto.*;
import com.research.portal.security.JwtService;
import com.research.portal.user.entity.RoleEntity;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.entity.UserProfileEntity;
import com.research.portal.user.repo.RoleRepository;
import com.research.portal.user.repo.UserRepository;
import io.jsonwebtoken.Claims;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String login = request.getUsername().trim();

        Optional<UserEntity> userOpt = userRepository.findByUsernameIgnoreCaseAndDeletedId(login, UserEntity.NOT_DELETED);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmailIgnoreCaseAndDeletedId(login, UserEntity.NOT_DELETED);
        }

        UserEntity user = userOpt.orElseThrow(() -> new BadCredentialsException("Invalid username or password"));
        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new BadCredentialsException("Account disabled");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String role = resolveRoleCode(user);
        return buildAuthResponse(user, role);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsernameIgnoreCaseAndDeletedId(request.getUsername(), UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.existsByEmailIgnoreCaseAndDeletedId(request.getEmail(), UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Email already exists");
        }

        // 手机号可选：未填写时存 NULL（唯一索引允许多行为 NULL），
        // 不再写入 UUID 占位值，避免管理后台手机号列出现无意义字符串。
        String phone = request.getPhone() == null || request.getPhone().isBlank()
                ? null
                : request.getPhone().trim();

        if (phone != null && userRepository.existsByPhoneAndDeletedId(phone, UserEntity.NOT_DELETED)) {
            throw new IllegalArgumentException("Phone already exists");
        }

        RoleEntity userRole = roleRepository.findByCode("user")
                .orElseThrow(() -> new IllegalArgumentException("Role 'user' not initialized"));

        UserEntity user = new UserEntity();
        user.setUsername(request.getUsername().trim());
        user.setEmail(request.getEmail().trim());
        user.setPhone(phone);
        user.setRealName(request.getRealName() == null ? null : request.getRealName().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setStatus(1);
        user.getRoles().add(userRole);

        UserProfileEntity profile = new UserProfileEntity();
        profile.setUser(user);
        profile.setCountry(request.getCountry());
        profile.setCountryIso(request.getCountryIso());
        profile.setCity(request.getCity() == null ? "" : request.getCity());
        profile.setPostalCode(request.getPostalCode() == null ? "" : request.getPostalCode());
        profile.setOrganization(request.getOrganization());
        profile.setOrganizationType(request.getOrganizationType());
        profile.setIdentityCode(request.getIdentity());
        profile.setResearchDirection(request.getResearchDirection());

        user.setProfile(profile);

        UserEntity saved = userRepository.save(user);
        String role = resolveRoleCode(saved);
        return buildAuthResponse(saved, role);
    }

    public AuthResponse refresh(RefreshRequest request) {
        Claims claims = jwtService.parse(request.getRefreshToken());
        if (!"refresh".equals(jwtService.getTokenType(claims))) {
            throw new BadCredentialsException("Invalid refresh token");
        }

        Long userId = jwtService.getUserId(claims);
        UserEntity user = userRepository.findByIdAndDeletedId(userId, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));

        String role = resolveRoleCode(user);
        return buildAuthResponse(user, role);
    }

    @Transactional(readOnly = true)
    public UserInfo me(Long userId) {
        UserEntity user = userRepository.findByIdAndDeletedId(userId, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new BadCredentialsException("Unauthorized"));
        return toUserInfo(user, resolveRoleCode(user));
    }

    private AuthResponse buildAuthResponse(UserEntity user, String role) {
        AuthResponse resp = new AuthResponse();
        resp.setTokenType("Bearer");
        resp.setAccessToken(jwtService.generateAccessToken(user.getId(), role));
        resp.setRefreshToken(jwtService.generateRefreshToken(user.getId(), role));
        resp.setUser(toUserInfo(user, role));
        return resp;
    }

    private UserInfo toUserInfo(UserEntity user, String role) {
        UserInfo info = new UserInfo();
        info.setId(user.getId());
        info.setUsername(user.getUsername());
        info.setEmail(user.getEmail());
        info.setRealName(user.getRealName());
        info.setAvatarUrl(user.getAvatarUrl());
        info.setRole(role);
        info.setPhone(user.getPhone());

        UserProfileEntity p = user.getProfile();
        if (p != null) {
            info.setCountry(p.getCountry());
            info.setCountryIso(p.getCountryIso());
            info.setCity(p.getCity());
            info.setPostalCode(p.getPostalCode());
            info.setOrganization(p.getOrganization());
            info.setOrganizationType(p.getOrganizationType());
            info.setIdentity(p.getIdentityCode());
            info.setResearchDirection(p.getResearchDirection());
        }
        return info;
    }

    private String resolveRoleCode(UserEntity user) {
        return user.getRoles().stream()
                .map(RoleEntity::getCode)
                .min(Comparator.comparingInt(AuthService::rolePriority))
                .orElse("user");
    }

    private static int rolePriority(String code) {
        if (code == null) return 99;
        return switch (code) {
            case "admin" -> 0;
            case "internal" -> 1;
            case "user" -> 2;
            default -> 99;
        };
    }
}
