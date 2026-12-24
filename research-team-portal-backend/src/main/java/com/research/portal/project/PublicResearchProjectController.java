package com.research.portal.project;

import com.research.portal.common.ApiResponse;
import com.research.portal.project.dto.ResearchProjectDto;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/research-projects")
public class PublicResearchProjectController {

    private final ResearchProjectService service;

    public PublicResearchProjectController(ResearchProjectService service) {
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
}
