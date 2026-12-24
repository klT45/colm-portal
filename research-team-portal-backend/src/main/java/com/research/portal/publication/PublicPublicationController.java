package com.research.portal.publication;

import com.research.portal.common.ApiResponse;
import com.research.portal.publication.dto.PublicationDto;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/publications")
public class PublicPublicationController {

    private final PublicationService service;

    public PublicPublicationController(PublicationService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<PublicationDto>> getAllPublications() {
        return ApiResponse.ok(service.getAllPublications());
    }

    @GetMapping("/type/{type}")
    public ApiResponse<List<PublicationDto>> getPublicationsByType(@PathVariable String type) {
        return ApiResponse.ok(service.getPublicationsByType(type));
    }

    @GetMapping("/{id}")
    public ApiResponse<PublicationDto> getPublicationById(@PathVariable Integer id) {
        return ApiResponse.ok(service.getPublicationById(id));
    }
}
