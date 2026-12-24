package com.research.portal.team;

import com.research.portal.common.ApiResponse;
import com.research.portal.team.dto.AdminTeamMemberDto;
import com.research.portal.team.dto.CreateTeamMemberRequest;
import com.research.portal.team.dto.UpdateTeamMemberRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/team")
public class AdminTeamMemberController {

    private final TeamMemberService service;

    public AdminTeamMemberController(TeamMemberService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<AdminTeamMemberDto>> getAllMembers() {
        return ApiResponse.ok(service.getAllAdminMembers());
    }

    @GetMapping("/{id}")
    public ApiResponse<AdminTeamMemberDto> getMember(@PathVariable Long id) {
        return ApiResponse.ok(service.getAdminMember(id));
    }

    @PostMapping
    public ApiResponse<AdminTeamMemberDto> createMember(@RequestBody CreateTeamMemberRequest request) {
        return ApiResponse.ok(service.createMember(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<AdminTeamMemberDto> updateMember(@PathVariable Long id, @RequestBody UpdateTeamMemberRequest request) {
        return ApiResponse.ok(service.updateMember(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteMember(@PathVariable Long id) {
        service.deleteMember(id);
        return ApiResponse.ok(null);
    }
}
