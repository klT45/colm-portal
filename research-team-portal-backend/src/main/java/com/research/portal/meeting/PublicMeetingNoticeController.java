package com.research.portal.meeting;

import com.research.portal.common.ApiResponse;
import com.research.portal.meeting.dto.MeetingNoticeDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/meeting-notices")
public class PublicMeetingNoticeController {

    private final MeetingNoticeService service;

    public PublicMeetingNoticeController(MeetingNoticeService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<MeetingNoticeDto>> list(
            @RequestParam(defaultValue = "cn") String lang,
            @RequestParam(defaultValue = "20") int limit
    ) {
        return ApiResponse.ok(service.listPublished(lang, limit));
    }

    @GetMapping("/{id}")
    public ApiResponse<MeetingNoticeDto> get(@PathVariable Long id, @RequestParam(defaultValue = "cn") String lang) {
        return ApiResponse.ok(service.getPublished(id, lang));
    }
}
