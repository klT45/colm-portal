package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingRegistrationDto;
import com.research.portal.training.dto.UpdateTrainingRegistrationReviewRequest;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/training/registrations")
public class AdminTrainingRegistrationController {

    private final TrainingRegistrationService service;

    public AdminTrainingRegistrationController(TrainingRegistrationService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<TrainingRegistrationDto>> list(@RequestParam(required = false) Long courseId) {
        if (courseId != null) {
            return ApiResponse.ok(service.listByCourse(courseId));
        }
        return ApiResponse.ok(service.listAdmin());
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String reviewStatus,
            @RequestParam(required = false) String keyword
    ) {
        byte[] content = service.exportCsv(courseId, reviewStatus, keyword);
        String filename = "training-registration-list-" + LocalDate.now() + ".csv";
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(filename, StandardCharsets.UTF_8)
                        .build().toString())
                .contentLength(content.length)
                .body(content);
    }

    @GetMapping("/{id}")
    public ApiResponse<TrainingRegistrationDto> get(@PathVariable Long id) {
        return ApiResponse.ok(service.getAdmin(id));
    }

    @PatchMapping("/{id}/review")
    public ApiResponse<TrainingRegistrationDto> updateReview(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTrainingRegistrationReviewRequest request
    ) {
        return ApiResponse.ok(service.updateReview(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
