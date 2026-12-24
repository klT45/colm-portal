package com.research.portal.mail;

import com.research.portal.common.ApiResponse;
import com.research.portal.mail.dto.SiteMailDto;
import com.research.portal.mail.dto.UnreadCountDto;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mails")
public class UserMailController {

    private final SiteMailService service;

    public UserMailController(SiteMailService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<SiteMailDto>> list(Authentication authentication) {
        return ApiResponse.ok(service.listMyMails(requireUserId(authentication)));
    }

    @GetMapping("/unread-count")
    public ApiResponse<UnreadCountDto> unreadCount(Authentication authentication) {
        return ApiResponse.ok(new UnreadCountDto(service.unreadCount(requireUserId(authentication))));
    }

    @GetMapping("/{id}")
    public ApiResponse<SiteMailDto> get(Authentication authentication, @PathVariable Long id) {
        return ApiResponse.ok(service.getAndMarkRead(requireUserId(authentication), id));
    }

    @PostMapping("/read-all")
    public ApiResponse<Void> markAllRead(Authentication authentication) {
        service.markAllRead(requireUserId(authentication));
        return ApiResponse.ok(null);
    }

    private Long requireUserId(Authentication authentication) {
        Long userId = authentication == null ? null : (Long) authentication.getPrincipal();
        if (userId == null) {
            throw new BadCredentialsException("Unauthorized");
        }
        return userId;
    }
}
