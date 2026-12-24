package com.research.portal.pagecontent;

import com.research.portal.common.ApiResponse;
import com.research.portal.pagecontent.dto.PageContentDto;
import com.research.portal.pagecontent.dto.SavePageContentDraftRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/page-contents")
public class AdminPageContentController {

    private final PageContentService service;

    public AdminPageContentController(PageContentService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<PageContentDto>> list() {
        return ApiResponse.ok(service.listAll());
    }

    @GetMapping("/{pageKey}")
    public ApiResponse<PageContentDto> get(@PathVariable String pageKey) {
        return ApiResponse.ok(service.get(pageKey));
    }

    @PutMapping("/{pageKey}/draft")
    public ApiResponse<PageContentDto> saveDraft(
            @PathVariable String pageKey,
            @Valid @RequestBody SavePageContentDraftRequest request
    ) {
        return ApiResponse.ok(service.saveDraft(pageKey, request.getContentJson()));
    }

    @PostMapping("/{pageKey}/publish")
    public ApiResponse<PageContentDto> publish(@PathVariable String pageKey) {
        return ApiResponse.ok(service.publish(pageKey));
    }
}
