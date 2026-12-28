package com.research.portal.user;

import com.research.portal.auth.dto.UserInfo;
import com.research.portal.user.dto.UpdateMeRequest;
import com.research.portal.user.entity.RoleEntity;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.entity.UserProfileEntity;
import com.research.portal.user.repo.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String requireEmail(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("Login required.");
        }
        return userRepository.findEmailByIdAndDeletedId(userId, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new IllegalArgumentException("Current user not found."));
    }

    public Map<Long, String> getUsernames(Set<Long> ids) {
        if (ids.isEmpty()) return Map.of();
        return userRepository.findAllByIdInAndDeletedId(ids, UserEntity.NOT_DELETED).stream()
                .collect(Collectors.toMap(UserRepository.UserName::id, UserRepository.UserName::username));
    }

    @Transactional
    public UserInfo updateMe(Long userId, UpdateMeRequest request) {
        UserEntity user = userRepository.findByIdAndDeletedId(userId, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Unauthorized"));

        String nextEmail = request.getEmail() == null ? null : request.getEmail().trim();
        if (nextEmail != null && !nextEmail.equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmailIgnoreCaseAndDeletedId(nextEmail, UserEntity.NOT_DELETED)) {
                throw new IllegalArgumentException("Email already exists");
            }
            user.setEmail(nextEmail);
        }

        String nextPhone = request.getPhone() == null ? null : request.getPhone().trim();
        if (nextPhone != null && !nextPhone.equals(user.getPhone())) {
            if (userRepository.existsByPhoneAndDeletedId(nextPhone, UserEntity.NOT_DELETED)) {
                throw new IllegalArgumentException("Phone already exists");
            }
            user.setPhone(nextPhone);
        }

        user.setRealName(request.getRealName());
        user.setAvatarUrl(request.getAvatarUrl());

        UserProfileEntity profile = user.getProfile();
        if (profile == null) {
            profile = new UserProfileEntity();
            profile.setUser(user);
            user.setProfile(profile);
        }

        profile.setCountry(request.getCountry());
        profile.setCountryIso(request.getCountryIso());
        profile.setCity(request.getCity());
        profile.setPostalCode(request.getPostalCode());
        profile.setOrganization(request.getOrganization());
        profile.setOrganizationType(request.getOrganizationType());
        profile.setIdentityCode(request.getIdentity());
        profile.setResearchDirection(request.getResearchDirection());

        UserEntity saved = userRepository.save(user);
        return toUserInfo(saved, resolveRoleCode(saved));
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
                .min(Comparator.comparingInt(UserService::rolePriority))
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
