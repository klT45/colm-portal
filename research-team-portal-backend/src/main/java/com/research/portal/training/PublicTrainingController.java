package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingCourseDetailDto;
import com.research.portal.training.dto.TrainingCourseDto;
import com.research.portal.training.dto.TrainingMaterialDto;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api/training")
public class PublicTrainingController {

    private final TrainingCourseService service;
    private final TrainingCourseWorkspaceService workspaceService;

    public PublicTrainingController(TrainingCourseService service, TrainingCourseWorkspaceService workspaceService) {
        this.service = service;
        this.workspaceService = workspaceService;
    }

    @GetMapping("/courses")
    public ApiResponse<List<TrainingCourseDto>> listCourses() {
        return ApiResponse.ok(service.listCourses());
    }

    @GetMapping("/courses/{id}")
    public ApiResponse<TrainingCourseDetailDto> getCourse(@PathVariable Long id) {
        return ApiResponse.ok(service.getCourse(id));
    }

    @GetMapping("/materials")
    public ApiResponse<List<TrainingMaterialDto>> listPublicMaterials() {
        return ApiResponse.ok(workspaceService.listPublicMaterials());
    }

    @GetMapping("/materials/{materialId}/download")
    public ResponseEntity<Resource> downloadPublicMaterial(
            @PathVariable Long materialId,
            @RequestParam(defaultValue = "false") boolean inline
    ) throws MalformedURLException {
        return TrainingCourseWorkspaceController.download(workspaceService.downloadPublicMaterial(materialId), inline);
    }
}
