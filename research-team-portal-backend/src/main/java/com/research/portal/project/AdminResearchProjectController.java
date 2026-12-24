package com.research.portal.project;

import com.research.portal.common.ApiResponse;
import com.research.portal.project.dto.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/research-projects")
public class AdminResearchProjectController {

    private final ResearchProjectService service;

    public AdminResearchProjectController(ResearchProjectService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<ResearchProjectDto>> getAllProjects() {
        return ApiResponse.ok(service.getAllProjects());
    }

    @GetMapping("/{id}")
    public ApiResponse<ResearchProjectDto> getProjectById(@PathVariable Integer id) {
        return ApiResponse.ok(service.getProjectById(id));
    }

    @PostMapping
    public ApiResponse<ResearchProjectDto> createProject(@RequestBody CreateResearchProjectRequest request) {
        return ApiResponse.ok(service.createProject(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ResearchProjectDto> updateProject(@PathVariable Integer id, @RequestBody UpdateResearchProjectRequest request) {
        return ApiResponse.ok(service.updateProject(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteProject(@PathVariable Integer id) {
        service.deleteProject(id);
        return ApiResponse.ok(null);
    }
}
