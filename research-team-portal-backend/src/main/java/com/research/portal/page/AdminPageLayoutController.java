package com.research.portal.page;

import com.research.portal.common.ApiResponse;
import com.research.portal.page.dto.PageLayoutDto;
import com.research.portal.page.dto.SaveDraftRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/pages")
public class AdminPageLayoutController {

    private final PageLayoutService service;

    public AdminPageLayoutController(PageLayoutService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<PageLayoutDto>> list() {
        return ApiResponse.ok(service.listAll());
    }

    @GetMapping("/{pageKey}")
    public ApiResponse<PageLayoutDto> get(@PathVariable String pageKey) {
        return ApiResponse.ok(service.get(pageKey));
    }

    @PutMapping("/{pageKey}/draft")
    public ApiResponse<PageLayoutDto> saveDraft(@PathVariable String pageKey, @Valid @RequestBody SaveDraftRequest request) {
        return ApiResponse.ok(service.saveDraft(pageKey, request.getSchemaJson()));
    }

    @PostMapping("/{pageKey}/publish")
    public ApiResponse<PageLayoutDto> publish(@PathVariable String pageKey) {
        return ApiResponse.ok(service.publish(pageKey));
    }
}
