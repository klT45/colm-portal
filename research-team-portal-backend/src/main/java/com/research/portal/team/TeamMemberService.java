package com.research.portal.team;

import com.research.portal.team.dto.AdminTeamMemberDto;
import com.research.portal.team.dto.CreateTeamMemberRequest;
import com.research.portal.team.dto.TeamMemberDto;
import com.research.portal.team.dto.UpdateTeamMemberRequest;
import com.research.portal.team.entity.TeamMemberEntity;
import com.research.portal.team.repo.TeamMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class TeamMemberService {

    private final TeamMemberRepository repository;

    public TeamMemberService(TeamMemberRepository repository) {
        this.repository = repository;
    }

    public List<TeamMemberDto> getTeam(String lang) {
        return repository.findByIsDeletedFalseOrderBySortOrderAscIdAsc().stream()
                .map(entity -> toPublicDto(entity, lang))
                .toList();
    }

    public TeamMemberDto getTeamMemberDetail(String memberCode, String lang) {
        TeamMemberEntity entity = repository.findByMemberCodeAndIsDeletedFalse(memberCode)
                .orElseThrow(() -> new RuntimeException("Team member not found: " + memberCode));
        return toPublicDto(entity, lang);
    }

    public List<AdminTeamMemberDto> getAllAdminMembers() {
        return repository.findByIsDeletedFalseOrderBySortOrderAscIdAsc().stream()
                .map(this::toAdminDto)
                .toList();
    }

    public AdminTeamMemberDto getAdminMember(Long id) {
        return toAdminDto(getEntity(id));
    }

    @Transactional
    public AdminTeamMemberDto createMember(CreateTeamMemberRequest request) {
        TeamMemberEntity entity = new TeamMemberEntity();
        entity.setMemberCode(requireText(request.getMemberCode(), "memberCode"));
        entity.setNameCn(normalizeOptionalText(request.getNameCn()));
        entity.setNameEn(requireText(request.getNameEn(), "nameEn"));
        entity.setRoleCn(normalizeOptionalText(request.getRoleCn()));
        entity.setRoleEn(requireText(request.getRoleEn(), "roleEn"));
        entity.setBioCn(normalizeOptionalText(request.getBioCn()));
        entity.setBioEn(requireText(request.getBioEn(), "bioEn"));
        entity.setAvatarUrl(requireText(request.getAvatarUrl(), "avatarUrl"));
        entity.setProfileUrl(normalizeOptionalText(request.getProfileUrl()));
        entity.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());
        entity.setIsDeleted(false);
        entity.setCreatedAt(Instant.now());
        entity.setUpdatedAt(Instant.now());
        repository.save(entity);
        return toAdminDto(entity);
    }

    @Transactional
    public AdminTeamMemberDto updateMember(Long id, UpdateTeamMemberRequest request) {
        TeamMemberEntity entity = getEntity(id);

        if (request.getMemberCode() != null) entity.setMemberCode(requireText(request.getMemberCode(), "memberCode"));
        if (request.getNameCn() != null) entity.setNameCn(normalizeOptionalText(request.getNameCn()));
        if (request.getNameEn() != null) entity.setNameEn(requireText(request.getNameEn(), "nameEn"));
        if (request.getRoleCn() != null) entity.setRoleCn(normalizeOptionalText(request.getRoleCn()));
        if (request.getRoleEn() != null) entity.setRoleEn(requireText(request.getRoleEn(), "roleEn"));
        if (request.getBioCn() != null) entity.setBioCn(normalizeOptionalText(request.getBioCn()));
        if (request.getBioEn() != null) entity.setBioEn(requireText(request.getBioEn(), "bioEn"));
        if (request.getAvatarUrl() != null) entity.setAvatarUrl(requireText(request.getAvatarUrl(), "avatarUrl"));
        if (request.getProfileUrl() != null) entity.setProfileUrl(normalizeOptionalText(request.getProfileUrl()));
        if (request.getSortOrder() != null) entity.setSortOrder(request.getSortOrder());
        entity.setUpdatedAt(Instant.now());

        repository.save(entity);
        return toAdminDto(entity);
    }

    @Transactional
    public void deleteMember(Long id) {
        TeamMemberEntity entity = getEntity(id);
        entity.setIsDeleted(true);
        entity.setUpdatedAt(Instant.now());
        repository.save(entity);
    }

    private TeamMemberEntity getEntity(Long id) {
        return repository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new RuntimeException("Team member not found: " + id));
    }

    private TeamMemberDto toPublicDto(TeamMemberEntity entity, String lang) {
        boolean useChinese = lang != null && lang.toLowerCase(Locale.ROOT).startsWith("cn");

        TeamMemberDto dto = new TeamMemberDto();
        dto.setId(entity.getMemberCode());
        dto.setName(useChinese && hasText(entity.getNameCn()) ? entity.getNameCn() : entity.getNameEn());
        dto.setRole(useChinese && hasText(entity.getRoleCn()) ? entity.getRoleCn() : entity.getRoleEn());
        dto.setBio(useChinese && hasText(entity.getBioCn()) ? entity.getBioCn() : entity.getBioEn());
        dto.setAvatarUrl(entity.getAvatarUrl());
        dto.setProfileUrl(entity.getProfileUrl());
        return dto;
    }

    private AdminTeamMemberDto toAdminDto(TeamMemberEntity entity) {
        AdminTeamMemberDto dto = new AdminTeamMemberDto();
        dto.setId(entity.getId());
        dto.setMemberCode(entity.getMemberCode());
        dto.setNameCn(entity.getNameCn());
        dto.setNameEn(entity.getNameEn());
        dto.setRoleCn(entity.getRoleCn());
        dto.setRoleEn(entity.getRoleEn());
        dto.setBioCn(entity.getBioCn());
        dto.setBioEn(entity.getBioEn());
        dto.setAvatarUrl(entity.getAvatarUrl());
        dto.setProfileUrl(entity.getProfileUrl());
        dto.setSortOrder(entity.getSortOrder());
        return dto;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String requireText(String value, String fieldName) {
        String normalized = normalizeOptionalText(value);
        if (normalized == null) {
            throw new RuntimeException("Missing required field: " + fieldName);
        }
        return normalized;
    }

    private String normalizeOptionalText(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        return normalized.isEmpty() ? null : normalized;
    }
}
