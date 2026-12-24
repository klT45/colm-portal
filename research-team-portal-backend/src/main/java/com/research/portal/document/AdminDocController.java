package com.research.portal.document;

import com.research.portal.common.ApiResponse;
import com.research.portal.document.dto.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/docs")
public class AdminDocController {

    private final DocService docService;

    public AdminDocController(DocService docService) {
        this.docService = docService;
    }

    // ========== DocType CRUD ==========

    @GetMapping("/types")
    public ApiResponse<List<DocTypeDto>> getAllDocTypes() {
        return ApiResponse.ok(docService.getAllDocTypes());
    }

    @PostMapping("/types")
    public ApiResponse<DocTypeDto> createDocType(@RequestBody DocTypeDto request) {
        return ApiResponse.ok(docService.createDocType(request.getTypeName()));
    }

    @DeleteMapping("/types/{id}")
    public ApiResponse<Void> deleteDocType(@PathVariable Integer id) {
        docService.deleteDocType(id);
        return ApiResponse.ok(null);
    }

    // ========== Doc CRUD ==========

    @GetMapping
    public ApiResponse<List<DocDto>> getAllDocs() {
        return ApiResponse.ok(docService.getAllDocs());
    }

    @GetMapping("/{id}")
    public ApiResponse<DocDto> getDocById(@PathVariable Integer id) {
        return ApiResponse.ok(docService.getDocById(id));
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

    // ========== Software CRUD ==========

    @GetMapping("/software")
    public ApiResponse<List<SoftwareDto>> getAllSoftware() {
        return ApiResponse.ok(docService.getAllSoftware());
    }

    @GetMapping("/software/{id}")
    public ApiResponse<SoftwareDto> getSoftwareById(@PathVariable Integer id) {
        return ApiResponse.ok(docService.getSoftwareById(id));
    }

    @PostMapping("/software")
    public ApiResponse<SoftwareDto> createSoftware(@RequestBody CreateSoftwareRequest request) {
        return ApiResponse.ok(docService.createSoftware(request));
    }

    @PutMapping("/software/{id}")
    public ApiResponse<SoftwareDto> updateSoftware(@PathVariable Integer id, @RequestBody UpdateSoftwareRequest request) {
        return ApiResponse.ok(docService.updateSoftware(id, request));
    }

    @DeleteMapping("/software/{id}")
    public ApiResponse<Void> deleteSoftware(@PathVariable Integer id) {
        docService.deleteSoftware(id);
        return ApiResponse.ok(null);
    }
}
