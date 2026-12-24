package com.research.portal.meeting;

import com.research.portal.common.ApiResponse;
import com.research.portal.meeting.dto.MeetingNoticeDto;
import com.research.portal.meeting.dto.MeetingNoticeRequest;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/meeting-notices")
public class AdminMeetingNoticeController {

    private final MeetingNoticeService service;

    public AdminMeetingNoticeController(MeetingNoticeService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<MeetingNoticeDto>> list() {
        return ApiResponse.ok(service.listAdmin());
    }

    @GetMapping("/{id}")
    public ApiResponse<MeetingNoticeDto> get(@PathVariable Long id) {
        return ApiResponse.ok(service.getAdmin(id));
    }

    @PostMapping
    public ApiResponse<MeetingNoticeDto> create(@RequestBody MeetingNoticeRequest request) {
        return ApiResponse.ok(service.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<MeetingNoticeDto> update(@PathVariable Long id, @RequestBody MeetingNoticeRequest request) {
        return ApiResponse.ok(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.ok(null);
    }
}
