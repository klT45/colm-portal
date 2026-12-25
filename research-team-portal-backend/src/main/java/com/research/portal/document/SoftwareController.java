package com.research.portal.document;

import com.research.portal.common.ApiResponse;
import com.research.portal.common.FileDownloadUtil;
import com.research.portal.document.dto.*;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.util.List;

@RestController
@RequestMapping("/api/software")
public class SoftwareController {

    private final SoftwareService softwareService;
    private final FileDownloadUtil fileDownloadUtil;

    public SoftwareController(SoftwareService softwareService, FileDownloadUtil fileDownloadUtil) {
        this.softwareService = softwareService;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    @GetMapping
    public ApiResponse<List<SoftwareDto>> getAllSoftware() {
        return ApiResponse.ok(softwareService.getAllSoftware());
    }

    @GetMapping("/{id}")
    public ApiResponse<SoftwareDto> getSoftwareById(@PathVariable Integer id) {
        return ApiResponse.ok(softwareService.getSoftwareById(id));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadSoftware(@PathVariable Integer id) throws MalformedURLException {
        SoftwareDto software = softwareService.getSoftwareById(id);
        Resource resource = fileDownloadUtil.getFileAsResource(software.getDownloadUrl());

        if (resource == null) {
            return ResponseEntity.notFound().build();
        }

        String filename = software.getDownloadUrl().substring(software.getDownloadUrl().lastIndexOf('/') + 1);
        String contentType = fileDownloadUtil.getContentType(filename);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(resource);
    }

    @PostMapping
    public ApiResponse<SoftwareDto> createSoftware(@RequestBody CreateSoftwareRequest request) {
        return ApiResponse.ok(softwareService.createSoftware(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<SoftwareDto> updateSoftware(@PathVariable Integer id, @RequestBody UpdateSoftwareRequest request) {
        return ApiResponse.ok(softwareService.updateSoftware(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteSoftware(@PathVariable Integer id) {
        softwareService.deleteSoftware(id);
        return ApiResponse.ok(null);
    }
}
