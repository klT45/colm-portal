package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingAssignmentSubmissionDto;
import com.research.portal.training.dto.TrainingFileDownload;
import com.research.portal.training.dto.TrainingMaterialDto;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api/admin/training")
public class AdminTrainingWorkspaceController {
    private final TrainingCourseWorkspaceService service;

    public AdminTrainingWorkspaceController(TrainingCourseWorkspaceService service) {
        this.service = service;
    }

    @GetMapping("/submissions")
    public ApiResponse<List<TrainingAssignmentSubmissionDto>> listSubmissions(
            @RequestParam(required = false) Long courseId
    ) {
        return ApiResponse.ok(service.listAdminSubmissions(courseId));
    }

    @GetMapping("/submissions/{submissionId}/download")
    public ResponseEntity<Resource> downloadSubmission(@PathVariable Long submissionId) throws MalformedURLException {
        TrainingFileDownload file = service.downloadAdminSubmission(submissionId);
        return TrainingCourseWorkspaceController.download(file);
    }

    @DeleteMapping("/submissions/{submissionId}")
    public ApiResponse<Void> deleteSubmission(@PathVariable Long submissionId) throws IOException {
        service.deleteAdminSubmission(submissionId);
        return ApiResponse.ok(null);
    }

    @PostMapping(value = "/courses/{courseId}/materials", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<TrainingMaterialDto> uploadMaterial(
            @PathVariable Long courseId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {
        return ApiResponse.ok(service.uploadMaterial(courseId, currentUserId(authentication), file));
    }

    @DeleteMapping("/courses/{courseId}/materials/{materialId}")
    public ApiResponse<Void> deleteMaterial(
            @PathVariable Long courseId,
            @PathVariable Long materialId
    ) throws IOException {
        service.deleteMaterial(courseId, materialId);
        return ApiResponse.ok(null);
    }

    @GetMapping("/materials/{materialId}/download")
    public ResponseEntity<Resource> downloadMaterial(@PathVariable Long materialId) throws MalformedURLException {
        return TrainingCourseWorkspaceController.download(service.downloadAdminMaterial(materialId));
    }

    private Long currentUserId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Long userId)) {
            throw new IllegalArgumentException("Login required.");
        }
        return userId;
    }
}
