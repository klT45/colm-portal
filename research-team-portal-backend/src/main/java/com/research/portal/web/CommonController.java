package com.research.portal.web;

import com.research.portal.common.ApiResponse;
import com.research.portal.team.TeamMemberService;
import com.research.portal.team.dto.TeamMemberDto;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CommonController {

    private final TeamMemberService teamMemberService;

    public CommonController(TeamMemberService teamMemberService) {
        this.teamMemberService = teamMemberService;
    }

    @GetMapping("/team")
    public ApiResponse<List<TeamMemberDto>> getTeam(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(teamMemberService.getTeam(lang));
    }

    @GetMapping("/team/{id}/detail")
    public ApiResponse<TeamMemberDto> getTeamMemberDetail(@PathVariable String id, @RequestParam(required = false) String lang) {
        return ApiResponse.ok(teamMemberService.getTeamMemberDetail(id, lang));
    }
}
