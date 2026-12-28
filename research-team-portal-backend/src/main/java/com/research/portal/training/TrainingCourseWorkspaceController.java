package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingAssignmentSubmissionDto;
import com.research.portal.training.dto.TrainingCourseWorkspaceDto;
import com.research.portal.training.dto.TrainingFileDownload;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/training/courses/{courseId}/workspace")
public class TrainingCourseWorkspaceController {
    private final TrainingCourseWorkspaceService service;

    public TrainingCourseWorkspaceController(TrainingCourseWorkspaceService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<TrainingCourseWorkspaceDto> getWorkspace(
            @PathVariable Long courseId,
            Authentication authentication
    ) {
        return ApiResponse.ok(service.getWorkspace(courseId, currentUserId(authentication)));
    }

    @PostMapping(value = "/submissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<TrainingAssignmentSubmissionDto> submitAssignment(
            @PathVariable Long courseId,
            @RequestParam("assignmentName") String assignmentName,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) throws IOException {
        return ApiResponse.ok(service.submitAssignment(courseId, currentUserId(authentication), assignmentName, file));
    }

    @DeleteMapping("/submissions/{submissionId}")
    public ApiResponse<Void> deleteMySubmission(
            @PathVariable Long courseId,
            @PathVariable Long submissionId,
            Authentication authentication
    ) throws IOException {
        service.deleteMySubmission(courseId, submissionId, currentUserId(authentication));
        return ApiResponse.ok(null);
    }

    @GetMapping("/submissions/{submissionId}/download")
    public ResponseEntity<Resource> downloadMySubmission(
            @PathVariable Long courseId,
            @PathVariable Long submissionId,
            Authentication authentication
    ) throws MalformedURLException {
        return download(service.downloadMySubmission(courseId, submissionId, currentUserId(authentication)));
    }

    @GetMapping("/materials/{materialId}/download")
    public ResponseEntity<Resource> downloadMaterial(
            @PathVariable Long courseId,
            @PathVariable Long materialId,
            Authentication authentication
    ) throws MalformedURLException {
        return download(service.downloadCourseMaterial(courseId, materialId, currentUserId(authentication)));
    }

    private Long currentUserId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Long userId)) {
            throw new IllegalArgumentException("Login required.");
        }
        return userId;
    }

    static ResponseEntity<Resource> download(TrainingFileDownload file) {
        return download(file, false);
    }

    static ResponseEntity<Resource> download(TrainingFileDownload file, boolean inline) {
        if (file.resource() == null || !file.resource().exists()) {
            return ResponseEntity.notFound().build();
        }
        ContentDisposition disposition = inline
                ? ContentDisposition.inline().filename(file.filename(), StandardCharsets.UTF_8).build()
                : ContentDisposition.attachment().filename(file.filename(), StandardCharsets.UTF_8).build();
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString());
        if (file.size() > 0) {
            builder.contentLength(file.size());
        }
        return builder.body(file.resource());
    }
}
