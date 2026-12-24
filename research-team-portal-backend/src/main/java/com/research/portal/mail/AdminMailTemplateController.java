package com.research.portal.mail;

import com.research.portal.common.ApiResponse;
import com.research.portal.mail.dto.MailTemplateDto;
import com.research.portal.mail.dto.MailTemplateRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/mail-templates")
public class AdminMailTemplateController {

    private final SiteMailService service;

    public AdminMailTemplateController(SiteMailService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<MailTemplateDto>> list() {
        return ApiResponse.ok(service.listTemplates());
    }

    @PutMapping("/{id}")
    public ApiResponse<MailTemplateDto> update(@PathVariable Long id, @RequestBody MailTemplateRequest request) {
        return ApiResponse.ok(service.updateTemplate(id, request));
    }
}
