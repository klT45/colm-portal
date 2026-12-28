package com.research.portal.publication;

import com.research.portal.common.ApiResponse;
import com.research.portal.publication.dto.PublicationDto;
import com.research.portal.publication.dto.SavePublicationRequest;
import jakarta.validation.Valid;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/publications")
public class AdminPublicationController {

    private final PublicationService service;

    public AdminPublicationController(PublicationService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<PublicationDto>> getAllPublications() {
        return ApiResponse.ok(service.getAllPublications());
    }

    @GetMapping("/{id}")
    public ApiResponse<PublicationDto> getPublicationById(@PathVariable Integer id) {
        return ApiResponse.ok(service.getPublicationById(id));
    }

    @PostMapping
    public ApiResponse<PublicationDto> createPublication(
            @Validated(SavePublicationRequest.Create.class) @RequestBody SavePublicationRequest request) {
        return ApiResponse.ok(service.createPublication(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<PublicationDto> updatePublication(
            @PathVariable Integer id, @Valid @RequestBody SavePublicationRequest request) {
        return ApiResponse.ok(service.updatePublication(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deletePublication(@PathVariable Integer id) {
        service.deletePublication(id);
        return ApiResponse.ok(null);
    }
}
