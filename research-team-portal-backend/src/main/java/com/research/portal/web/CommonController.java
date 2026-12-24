package com.research.portal.web;

import com.research.portal.common.ApiResponse;
import com.research.portal.team.TeamMemberService;
import com.research.portal.team.dto.TeamMemberDto;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommonController {

    private final TeamMemberService teamMemberService;

    public CommonController(TeamMemberService teamMemberService) {
        this.teamMemberService = teamMemberService;
    }

    @GetMapping("/news")
    public ApiResponse<List<Object>> getNews(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(Collections.emptyList());
    }

    @GetMapping("/team")
    public ApiResponse<List<TeamMemberDto>> getTeam(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(teamMemberService.getTeam(lang));
    }

    @GetMapping("/team/{id}/detail")
    public ApiResponse<TeamMemberDto> getTeamMemberDetail(@PathVariable String id, @RequestParam(required = false) String lang) {
        return ApiResponse.ok(teamMemberService.getTeamMemberDetail(id, lang));
    }

    @GetMapping("/products")
    public ApiResponse<List<Object>> getProducts(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(Collections.emptyList());
    }

    @GetMapping("/products/type/{type}")
    public ApiResponse<List<Object>> getProductsByType(@PathVariable String type, @RequestParam(required = false) String lang) {
        return ApiResponse.ok(Collections.emptyList());
    }

    @GetMapping("/products/{id}/detail")
    public ApiResponse<Object> getProductDetail(@PathVariable String id, @RequestParam(required = false) String lang) {
        return ApiResponse.ok(Map.of("id", id, "name", "Unknown Product"));
    }

    @GetMapping("/research-areas")
    public ApiResponse<List<Object>> getResearchAreas(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(Collections.emptyList());
    }

    @GetMapping("/facilities")
    public ApiResponse<List<Object>> getFacilities(@RequestParam(required = false) String lang) {
        return ApiResponse.ok(Collections.emptyList());
    }
}
