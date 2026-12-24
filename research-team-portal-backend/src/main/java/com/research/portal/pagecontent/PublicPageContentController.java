package com.research.portal.pagecontent;

import com.research.portal.common.ApiResponse;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/page-contents")
public class PublicPageContentController {

    private final PageContentService service;

    public PublicPageContentController(PageContentService service) {
        this.service = service;
    }

    @GetMapping("/{pageKey}")
    public ApiResponse<String> getPublished(@PathVariable String pageKey) {
        return ApiResponse.ok(service.getPublishedContent(pageKey));
    }
}
