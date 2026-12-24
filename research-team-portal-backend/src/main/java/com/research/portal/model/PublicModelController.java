package com.research.portal.model;

import com.research.portal.common.ApiResponse;
import com.research.portal.model.dto.*;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api/models")
public class PublicModelController {

    private final ModelService modelService;

    public PublicModelController(ModelService modelService) {
        this.modelService = modelService;
    }

    @GetMapping
    public ApiResponse<List<ModelDto>> getAllModels() {
        return ApiResponse.ok(modelService.getAllModels());
    }

    @GetMapping("/{id}")
    public ApiResponse<ModelDto> getModelById(@PathVariable Integer id) {
        return ApiResponse.ok(modelService.getModelById(id));
    }

    @GetMapping("/{modelId}/files")
    public ApiResponse<List<ModelFileDto>> getModelFiles(
            @PathVariable Integer modelId,
            @RequestParam(required = false) Integer parentId) {
        if (parentId != null) {
            return ApiResponse.ok(modelService.getModelFilesByParent(modelId, parentId));
        }
        return ApiResponse.ok(modelService.getModelFiles(modelId));
    }

    @GetMapping("/{modelId}/files/{fileId}/download")
    public ResponseEntity<Resource> downloadModelFile(@PathVariable Integer modelId,
                                                      @PathVariable Integer fileId) throws MalformedURLException {
        ModelFileDto fileDto = modelService.getModelFile(fileId);
        Resource resource = modelService.getModelFileAsResource(fileId);

        if (resource == null || !resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        String filename = fileDto.getFileUrl();
        int lastSlash = Math.max(filename.lastIndexOf('/'), filename.lastIndexOf('\\'));
        if (lastSlash >= 0) {
            filename = filename.substring(lastSlash + 1);
        }

        String contentType = "application/octet-stream";
        if (filename.contains(".")) {
            String ext = filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
            switch (ext) {
                case "pdf": contentType = "application/pdf"; break;
                case "gz": case "tar": contentType = "application/gzip"; break;
                case "zip": contentType = "application/zip"; break;
            }
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }
}
