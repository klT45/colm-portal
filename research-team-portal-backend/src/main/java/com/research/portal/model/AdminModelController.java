package com.research.portal.model;

import com.research.portal.common.ApiResponse;
import com.research.portal.model.dto.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/models")
public class AdminModelController {

    private final ModelService modelService;

    public AdminModelController(ModelService modelService) {
        this.modelService = modelService;
    }

    // ========== Model CRUD ==========

    @GetMapping
    public ApiResponse<List<ModelDto>> getAllModels() {
        return ApiResponse.ok(modelService.getAllModels());
    }

    @GetMapping("/{id}")
    public ApiResponse<ModelDto> getModelById(@PathVariable Integer id) {
        return ApiResponse.ok(modelService.getModelById(id));
    }

    @PostMapping
    public ApiResponse<ModelDto> createModel(@RequestBody CreateModelRequest request) {
        return ApiResponse.ok(modelService.createModel(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ModelDto> updateModel(@PathVariable Integer id,
                                              @RequestBody UpdateModelRequest request) {
        return ApiResponse.ok(modelService.updateModel(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteModel(@PathVariable Integer id) {
        modelService.deleteModel(id);
        return ApiResponse.ok(null);
    }

    // ========== Model File CRUD ==========

    @GetMapping("/{modelId}/files")
    public ApiResponse<List<ModelFileDto>> getModelFiles(
            @PathVariable Integer modelId,
            @RequestParam(required = false) Integer parentId) {
        if (parentId != null) {
            return ApiResponse.ok(modelService.getModelFilesByParent(modelId, parentId));
        }
        return ApiResponse.ok(modelService.getModelFiles(modelId));
    }

    @PostMapping("/{modelId}/files")
    public ApiResponse<ModelFileDto> addModelFile(@PathVariable Integer modelId,
                                                   @RequestBody CreateModelFileRequest request) {
        return ApiResponse.ok(modelService.addModelFile(modelId, request));
    }

    @PutMapping("/{modelId}/files/{fileId}")
    public ApiResponse<ModelFileDto> updateModelFile(@PathVariable Integer modelId,
                                                      @PathVariable Integer fileId,
                                                      @RequestBody UpdateModelFileRequest request) {
        return ApiResponse.ok(modelService.updateModelFile(fileId, request));
    }

    @DeleteMapping("/{modelId}/files/{fileId}")
    public ApiResponse<Void> deleteModelFile(@PathVariable Integer modelId,
                                              @PathVariable Integer fileId) {
        modelService.deleteModelFile(fileId);
        return ApiResponse.ok(null);
    }
}
