package com.research.portal.meeting;

import com.research.portal.meeting.dto.MeetingNoticeDto;
import com.research.portal.meeting.dto.MeetingNoticeRequest;
import com.research.portal.meeting.entity.MeetingNoticeEntity;
import com.research.portal.meeting.repo.MeetingNoticeRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class MeetingNoticeService {
    private static final String PUBLISHED = "published";
    private static final Set<String> STATUSES = Set.of("draft", PUBLISHED, "archived");
    private static final DateTimeFormatter FORM_TIME = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final MeetingNoticeRepository repository;

    public MeetingNoticeService(MeetingNoticeRepository repository) {
        this.repository = repository;
    }

    public List<MeetingNoticeDto> listPublished(String lang, int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 50);
        return repository.findByStatusOrderByIsPinnedDescSortOrderAscMeetingTimeDescIdDesc(PUBLISHED, PageRequest.of(0, safeLimit))
                .stream()
                .map(entity -> toDto(entity, lang))
                .toList();
    }

    public MeetingNoticeDto getPublished(Long id, String lang) {
        MeetingNoticeEntity entity = getEntity(id);
        if (!PUBLISHED.equals(entity.getStatus())) {
            throw new RuntimeException("Meeting notice not found: " + id);
        }
        return toDto(entity, lang);
    }

    public List<MeetingNoticeDto> listAdmin() {
        return repository.findAllByOrderByIsPinnedDescSortOrderAscMeetingTimeDescIdDesc().stream()
                .map(entity -> toDto(entity, null))
                .toList();
    }

    public MeetingNoticeDto getAdmin(Long id) {
        return toDto(getEntity(id), null);
    }

    @Transactional
    public MeetingNoticeDto create(MeetingNoticeRequest request) {
        MeetingNoticeEntity entity = new MeetingNoticeEntity();
        applyRequest(entity, request, true);
        repository.save(entity);
        return toDto(entity, null);
    }

    @Transactional
    public MeetingNoticeDto update(Long id, MeetingNoticeRequest request) {
        MeetingNoticeEntity entity = getEntity(id);
        String previousStatus = entity.getStatus();
        applyRequest(entity, request, false);
        if (!PUBLISHED.equals(previousStatus) && PUBLISHED.equals(entity.getStatus()) && entity.getPublishedAt() == null) {
            entity.setPublishedAt(LocalDateTime.now());
        }
        repository.save(entity);
        return toDto(entity, null);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private void applyRequest(MeetingNoticeEntity entity, MeetingNoticeRequest request, boolean creating) {
        if (creating || request.getTitleCn() != null) entity.setTitleCn(requireText(request.getTitleCn(), "titleCn"));
        if (request.getTitleEn() != null) entity.setTitleEn(clean(request.getTitleEn()));
        if (request.getSummaryCn() != null) entity.setSummaryCn(clean(request.getSummaryCn()));
        if (request.getSummaryEn() != null) entity.setSummaryEn(clean(request.getSummaryEn()));
        if (creating || request.getContentCn() != null) entity.setContentCn(requireText(request.getContentCn(), "contentCn"));
        if (request.getContentEn() != null) entity.setContentEn(clean(request.getContentEn()));
        if (request.getMeetingTime() != null) entity.setMeetingTime(parseTime(request.getMeetingTime()));
        if (request.getLocationCn() != null) entity.setLocationCn(clean(request.getLocationCn()));
        if (request.getLocationEn() != null) entity.setLocationEn(clean(request.getLocationEn()));
        if (request.getSpeakerCn() != null) entity.setSpeakerCn(clean(request.getSpeakerCn()));
        if (request.getSpeakerEn() != null) entity.setSpeakerEn(clean(request.getSpeakerEn()));
        if (creating || request.getIsPinned() != null) entity.setIsPinned(Boolean.TRUE.equals(request.getIsPinned()));
        if (creating || request.getSortOrder() != null) entity.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());
        if (creating || request.getStatus() != null) applyStatus(entity, request.getStatus());
    }

    private void applyStatus(MeetingNoticeEntity entity, String rawStatus) {
        String status = clean(rawStatus);
        status = status == null ? PUBLISHED : status.toLowerCase(Locale.ROOT);
        if (!STATUSES.contains(status)) {
            throw new IllegalArgumentException("Unsupported meeting notice status: " + status);
        }
        entity.setStatus(status);
        if (PUBLISHED.equals(status) && entity.getPublishedAt() == null) {
            entity.setPublishedAt(LocalDateTime.now());
        }
    }

    private MeetingNoticeEntity getEntity(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Meeting notice not found: " + id));
    }

    private MeetingNoticeDto toDto(MeetingNoticeEntity entity, String lang) {
        boolean cn = lang == null || lang.toLowerCase(Locale.ROOT).startsWith("cn") || lang.toLowerCase(Locale.ROOT).startsWith("zh");
        MeetingNoticeDto dto = new MeetingNoticeDto();
        dto.setId(entity.getId());
        dto.setTitleCn(entity.getTitleCn());
        dto.setTitleEn(entity.getTitleEn());
        dto.setTitle(pick(entity.getTitleCn(), entity.getTitleEn(), cn));
        dto.setSummaryCn(entity.getSummaryCn());
        dto.setSummaryEn(entity.getSummaryEn());
        dto.setSummary(pick(entity.getSummaryCn(), entity.getSummaryEn(), cn));
        dto.setContentCn(entity.getContentCn());
        dto.setContentEn(entity.getContentEn());
        dto.setContent(pick(entity.getContentCn(), entity.getContentEn(), cn));
        dto.setMeetingTime(entity.getMeetingTime());
        dto.setLocationCn(entity.getLocationCn());
        dto.setLocationEn(entity.getLocationEn());
        dto.setLocation(pick(entity.getLocationCn(), entity.getLocationEn(), cn));
        dto.setSpeakerCn(entity.getSpeakerCn());
        dto.setSpeakerEn(entity.getSpeakerEn());
        dto.setSpeaker(pick(entity.getSpeakerCn(), entity.getSpeakerEn(), cn));
        dto.setStatus(entity.getStatus());
        dto.setIsPinned(Boolean.TRUE.equals(entity.getIsPinned()));
        dto.setSortOrder(entity.getSortOrder());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        dto.setPublishedAt(entity.getPublishedAt());
        return dto;
    }

    private String pick(String cn, String en, boolean useChinese) {
        return useChinese ? (hasText(cn) ? cn : en) : (hasText(en) ? en : cn);
    }

    private LocalDateTime parseTime(String value) {
        String cleanValue = clean(value);
        if (cleanValue == null) return null;
        try {
            return LocalDateTime.parse(cleanValue);
        } catch (DateTimeParseException ignored) {
            try {
                return LocalDateTime.parse(cleanValue, FORM_TIME);
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("Invalid meetingTime format. Use 2026-06-04T14:30");
            }
        }
    }

    private String requireText(String value, String fieldName) {
        String text = clean(value);
        if (text == null) {
            throw new IllegalArgumentException("Missing required field: " + fieldName);
        }
        return text;
    }

    private String clean(String value) {
        if (value == null) return null;
        String text = value.trim();
        return text.isEmpty() ? null : text;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
