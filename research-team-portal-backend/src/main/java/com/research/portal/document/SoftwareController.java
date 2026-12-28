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

    private final DocService docService;
    private final FileDownloadUtil fileDownloadUtil;

    public SoftwareController(DocService docService, FileDownloadUtil fileDownloadUtil) {
        this.docService = docService;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    @GetMapping
    public ApiResponse<List<SoftwareDto>> getAllSoftware() {
        return ApiResponse.ok(docService.getAllSoftware());
    }

    @GetMapping("/{id}")
    public ApiResponse<SoftwareDto> getSoftwareById(@PathVariable Integer id) {
        return ApiResponse.ok(docService.getSoftwareById(id));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadSoftware(@PathVariable Integer id) throws MalformedURLException {
        SoftwareDto software = docService.getSoftwareById(id);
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
}
