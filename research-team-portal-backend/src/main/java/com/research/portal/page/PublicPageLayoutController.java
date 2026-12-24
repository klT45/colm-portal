package com.research.portal.page;

import com.research.portal.common.ApiResponse;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pages")
public class PublicPageLayoutController {

    private final PageLayoutService service;

    public PublicPageLayoutController(PageLayoutService service) {
        this.service = service;
    }

    @GetMapping("/{pageKey}")
    public ApiResponse<String> getPublished(@PathVariable String pageKey) {
        return ApiResponse.ok(service.getPublishedSchema(pageKey));
    }
}
