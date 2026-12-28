package com.research.portal.document;

import com.research.portal.common.ApiResponse;
import com.research.portal.common.FileDownloadUtil;
import com.research.portal.document.dto.*;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/docs")
public class DocController {

    private final DocService docService;
    private final FileDownloadUtil fileDownloadUtil;

    public DocController(DocService docService, FileDownloadUtil fileDownloadUtil) {
        this.docService = docService;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    @GetMapping("/types")
    public ApiResponse<List<DocTypeDto>> getAllDocTypes() {
        return ApiResponse.ok(docService.getAllDocTypes());
    }

    @GetMapping
    public ApiResponse<List<DocDto>> getAllDocs() {
        return ApiResponse.ok(docService.getAllDocs());
    }

    @GetMapping("/{id}")
    public ApiResponse<DocDto> getDocById(@PathVariable Integer id) {
        return ApiResponse.ok(docService.getDocById(id));
    }

    @GetMapping("/type/{typeId}")
    public ApiResponse<List<DocDto>> getDocsByType(@PathVariable Integer typeId) {
        return ApiResponse.ok(docService.getDocsByTypeId(typeId));
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadDoc(@PathVariable Integer id) throws MalformedURLException {
        DocDto doc = docService.getDocById(id);
        Resource resource = fileDownloadUtil.getFileAsResource(doc.getDownloadUrl());

        if (resource == null || !resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        String filename = doc.getDownloadUrl().substring(doc.getDownloadUrl().lastIndexOf('/') + 1);
        String contentType = fileDownloadUtil.getContentType(filename);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(filename, StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(resource);
    }

    @PostMapping
    public ApiResponse<DocDto> createDoc(@RequestBody CreateDocRequest request) {
        return ApiResponse.ok(docService.createDoc(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<DocDto> updateDoc(@PathVariable Integer id, @RequestBody UpdateDocRequest request) {
        return ApiResponse.ok(docService.updateDoc(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteDoc(@PathVariable Integer id) {
        docService.deleteDoc(id);
        return ApiResponse.ok(null);
    }
}
