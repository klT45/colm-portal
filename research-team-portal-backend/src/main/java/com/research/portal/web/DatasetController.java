package com.research.portal.web;

import com.research.portal.common.ApiResponse;
import com.research.portal.dataset.DatasetService;
import com.research.portal.dataset.dto.DatasetDto;
import com.research.portal.dataset.dto.KeywordDto;
import com.research.portal.dataset.dto.VariableDto;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/datasets")
public class DatasetController {

    private final DatasetService datasetService;

    public DatasetController(DatasetService datasetService) {
        this.datasetService = datasetService;
    }

    @GetMapping
    public ApiResponse<List<DatasetDto>> getDatasets(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String years,
            @RequestParam(required = false) String variables) {

        List<Integer> parsedYears = parseYears(years);
        List<String> parsedVariables = parseVariableNames(variables);
        String normalizedKeyword = normalize(keyword);
        String normalizedRegion = normalize(region);
        String regionJson = normalizedRegion == null ? null : String.format("\"%s\"", normalizedRegion.replace("\\", "\\\\").replace("\"", "\\\""));

        List<DatasetDto> datasets = datasetService.searchDatasets(
                normalizedKeyword,
                regionJson,
                parsedYears,
                parsedVariables
        );

        return ApiResponse.ok(datasets);
    }

    @GetMapping("/keywords")
    public ApiResponse<List<KeywordDto>> getAllKeywords() {
        return ApiResponse.ok(datasetService.getAllKeywords());
    }

    @GetMapping("/{id}")
    public ApiResponse<DatasetDto> getDataset(@PathVariable String id) {
        return ApiResponse.ok(datasetService.getDataset(id));
    }

    @GetMapping("/{id}/variables")
    public ApiResponse<List<VariableDto>> getDatasetVariables(@PathVariable String id) {
        return ApiResponse.ok(datasetService.getVariablesForDataset(id));
    }

    @GetMapping("/{id}/years")
    public ApiResponse<List<Integer>> getDatasetYears(@PathVariable String id) {
        return ApiResponse.ok(datasetService.getYearsForDataset(id));
    }

    @GetMapping("/{id}/variable-names")
    public ApiResponse<List<String>> getDatasetVariableNames(@PathVariable String id) {
        return ApiResponse.ok(datasetService.getVariableNamesForDataset(id));
    }

    @GetMapping("/{datasetId}/files/{variableId}/download")
    public ResponseEntity<Resource> downloadVariableFile(
            @PathVariable String datasetId,
            @PathVariable Integer variableId) throws MalformedURLException {
        DatasetService.DatasetFileResource fileResource = datasetService.getVariableFileAsResource(datasetId, variableId);
        Resource resource = fileResource == null ? null : fileResource.getResource();
        if (resource == null || !resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        String filename = fileResource.getFilename();
        if (filename == null || filename.isBlank()) {
            filename = resource.getFilename();
        }
        if (filename == null || filename.isBlank()) {
            filename = "download";
        }
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }

    @GetMapping("/filter/keyword/{keywordName}")
    public ApiResponse<List<DatasetDto>> getDatasetsByKeyword(@PathVariable String keywordName) {
        return ApiResponse.ok(datasetService.getDatasetsByKeyword(keywordName));
    }

    @GetMapping("/filter/region/{regionName}")
    public ApiResponse<List<DatasetDto>> getDatasetsByRegion(@PathVariable String regionName) {
        String normalizedRegion = normalize(regionName);
        String regionJson = normalizedRegion == null ? null : String.format("\"%s\"", normalizedRegion.replace("\\", "\\\\").replace("\"", "\\\""));
        return ApiResponse.ok(datasetService.getDatasetsByRegion(regionJson));
    }

    private List<Integer> parseYears(String years) {
        if (years == null || years.isBlank()) {
            return Collections.emptyList();
        }

        return Stream.of(years.split(","))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .map(Integer::valueOf)
                .collect(Collectors.toList());
    }

    private List<String> parseVariableNames(String variables) {
        if (variables == null || variables.isBlank()) {
            return Collections.emptyList();
        }

        return Stream.of(variables.split(","))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .collect(Collectors.toList());
    }

    private String normalize(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
