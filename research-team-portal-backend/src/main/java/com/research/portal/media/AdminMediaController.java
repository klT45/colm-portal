package com.research.portal.media;

import com.research.portal.common.ApiResponse;
import com.research.portal.media.dto.MediaUploadResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;

@RestController
@RequestMapping("/api/admin/media")
public class AdminMediaController {
    private final AdminMediaService adminMediaService;

    public AdminMediaController(AdminMediaService adminMediaService) {
        this.adminMediaService = adminMediaService;
    }

    @PostMapping("/images")
    public ApiResponse<MediaUploadResponse> uploadImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "pageKey", required = false) String pageKey
    ) {
        try {
            return ApiResponse.ok(adminMediaService.uploadImage(file, pageKey));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage(), ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded image.", ex);
        }
    }

    @PostMapping("/files")
    public ApiResponse<MediaUploadResponse> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "scope", required = false) String scope
    ) {
        try {
            return ApiResponse.ok(adminMediaService.uploadFile(file, scope));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage(), ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded file.", ex);
        }
    }
}
