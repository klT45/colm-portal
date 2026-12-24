package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.CreateTrainingRegistrationRequest;
import com.research.portal.training.dto.TrainingRegistrationDto;
import com.research.portal.training.dto.TrainingRegistrationStatusDto;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/training")
public class PublicTrainingRegistrationController {

    private final TrainingRegistrationService service;

    public PublicTrainingRegistrationController(TrainingRegistrationService service) {
        this.service = service;
    }

    @PostMapping("/courses/{courseId}/registrations")
    public ApiResponse<TrainingRegistrationDto> create(
            @PathVariable Long courseId,
            Authentication authentication,
            @Valid @RequestBody CreateTrainingRegistrationRequest request
    ) {
        return ApiResponse.ok(service.create(courseId, currentUserId(authentication), request));
    }

    @GetMapping("/courses/{courseId}/registrations/me/status")
    public ApiResponse<TrainingRegistrationStatusDto> getMyStatus(
            @PathVariable Long courseId,
            Authentication authentication
    ) {
        return ApiResponse.ok(service.findMyStatus(courseId, currentUserId(authentication)));
    }

    @GetMapping("/registrations/me")
    public ApiResponse<List<TrainingRegistrationStatusDto>> listMine(Authentication authentication) {
        return ApiResponse.ok(service.listMyRegistrations(currentUserId(authentication)));
    }

    private Long currentUserId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Long userId)) {
            throw new IllegalArgumentException("Login required.");
        }
        return userId;
    }
}
