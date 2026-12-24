package com.research.portal.publication;

import com.research.portal.common.ApiResponse;
import com.research.portal.publication.dto.PublicationDto;
import com.research.portal.publication.entity.PublicationEntity;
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
    public ApiResponse<PublicationDto> createPublication(@RequestBody PublicationEntity entity) {
        return ApiResponse.ok(service.createPublication(entity));
    }

    @PutMapping("/{id}")
    public ApiResponse<PublicationDto> updatePublication(@PathVariable Integer id, @RequestBody PublicationEntity entity) {
        return ApiResponse.ok(service.updatePublication(id, entity));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deletePublication(@PathVariable Integer id) {
        service.deletePublication(id);
        return ApiResponse.ok(null);
    }
}
