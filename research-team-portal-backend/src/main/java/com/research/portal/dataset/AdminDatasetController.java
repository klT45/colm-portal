package com.research.portal.dataset;

import com.research.portal.common.ApiResponse;
import com.research.portal.dataset.dto.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/datasets")
public class AdminDatasetController {

    private final DatasetService datasetService;

    public AdminDatasetController(DatasetService datasetService) {
        this.datasetService = datasetService;
    }

    // ========== Dataset CRUD ==========

    @GetMapping
    public ApiResponse<List<DatasetDto>> getAllDatasets() {
        return ApiResponse.ok(datasetService.getAllDatasets());
    }

    @GetMapping("/{id}")
    public ApiResponse<DatasetDto> getDataset(@PathVariable String id) {
        return ApiResponse.ok(datasetService.getDataset(id));
    }

    @PostMapping
    public ApiResponse<DatasetDto> createDataset(@RequestBody CreateDatasetRequest request) {
        return ApiResponse.ok(datasetService.createDataset(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<DatasetDto> updateDataset(@PathVariable String id, @RequestBody CreateDatasetRequest request) {
        return ApiResponse.ok(datasetService.updateDataset(id, request));
    }

    @PatchMapping("/{id}")
    public ApiResponse<DatasetDto> patchDataset(@PathVariable String id, @RequestBody UpdateDatasetRequest request) {
        return ApiResponse.ok(datasetService.patchDataset(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteDataset(@PathVariable String id) {
        datasetService.deleteDataset(id);
        return ApiResponse.ok(null);
    }

    // ========== Keyword CRUD ==========

    @GetMapping("/keywords")
    public ApiResponse<List<KeywordDto>> getAllKeywords() {
        return ApiResponse.ok(datasetService.getAllKeywords());
    }

    @PostMapping("/keywords")
    public ApiResponse<KeywordDto> createKeyword(@RequestBody KeywordRequest request) {
        return ApiResponse.ok(datasetService.createKeyword(request.getName()));
    }

    @DeleteMapping("/keywords/{id}")
    public ApiResponse<Void> deleteKeyword(@PathVariable Integer id) {
        datasetService.deleteKeyword(id);
        return ApiResponse.ok(null);
    }

    // ========== Dataset-Keyword Relations ==========

    @PostMapping("/{datasetId}/keywords/{keywordId}")
    public ApiResponse<Void> addKeywordToDataset(@PathVariable String datasetId, @PathVariable Integer keywordId) {
        datasetService.addKeywordToDataset(datasetId, keywordId);
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/{datasetId}/keywords/{keywordId}")
    public ApiResponse<Void> removeKeywordFromDataset(@PathVariable String datasetId, @PathVariable Integer keywordId) {
        datasetService.removeKeywordFromDataset(datasetId, keywordId);
        return ApiResponse.ok(null);
    }

    @GetMapping("/{datasetId}/keywords")
    public ApiResponse<List<KeywordDto>> getKeywordsForDataset(@PathVariable String datasetId) {
        return ApiResponse.ok(datasetService.getKeywordsForDataset(datasetId));
    }

    // ========== Variable CRUD ==========

    @GetMapping("/{datasetId}/variables")
    public ApiResponse<List<VariableDto>> getVariablesForDataset(@PathVariable String datasetId) {
        return ApiResponse.ok(datasetService.getVariablesForDataset(datasetId));
    }

    @PostMapping("/variables")
    public ApiResponse<VariableDto> createVariable(@RequestBody CreateVariableRequest request) {
        return ApiResponse.ok(datasetService.createVariable(request));
    }

    @PutMapping("/variables/{id}")
    public ApiResponse<VariableDto> updateVariable(@PathVariable Integer id, @RequestBody CreateVariableRequest request) {
        return ApiResponse.ok(datasetService.updateVariable(id, request));
    }

    @PatchMapping("/variables/{id}")
    public ApiResponse<VariableDto> patchVariable(@PathVariable Integer id, @RequestBody UpdateVariableRequest request) {
        return ApiResponse.ok(datasetService.patchVariable(id, request));
    }

    @DeleteMapping("/variables/{id}")
    public ApiResponse<Void> deleteVariable(@PathVariable Integer id) {
        datasetService.deleteVariable(id);
        return ApiResponse.ok(null);
    }

    // ========== Filters ==========

    @GetMapping("/filter/keyword/{keywordName}")
    public ApiResponse<List<DatasetDto>> getDatasetsByKeyword(@PathVariable String keywordName) {
        return ApiResponse.ok(datasetService.getDatasetsByKeyword(keywordName));
    }

    @GetMapping("/filter/region/{regionName}")
    public ApiResponse<List<DatasetDto>> getDatasetsByRegion(@PathVariable String regionName) {
        return ApiResponse.ok(datasetService.getDatasetsByRegion(regionName));
    }

    @GetMapping("/{datasetId}/years")
    public ApiResponse<List<Integer>> getYearsForDataset(@PathVariable String datasetId) {
        return ApiResponse.ok(datasetService.getYearsForDataset(datasetId));
    }

    @GetMapping("/{datasetId}/variable-names")
    public ApiResponse<List<String>> getVariableNamesForDataset(@PathVariable String datasetId) {
        return ApiResponse.ok(datasetService.getVariableNamesForDataset(datasetId));
    }
}
