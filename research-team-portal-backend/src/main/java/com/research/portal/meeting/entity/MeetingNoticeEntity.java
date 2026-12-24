package com.research.portal.meeting.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "meeting_notices")
public class MeetingNoticeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title_cn", nullable = false, length = 255)
    private String titleCn;

    @Column(name = "title_en", length = 255)
    private String titleEn;

    @Column(name = "summary_cn", length = 500)
    private String summaryCn;

    @Column(name = "summary_en", length = 500)
    private String summaryEn;

    @Column(name = "content_cn", nullable = false, columnDefinition = "TEXT")
    private String contentCn;

    @Column(name = "content_en", columnDefinition = "TEXT")
    private String contentEn;

    @Column(name = "meeting_time")
    private LocalDateTime meetingTime;

    @Column(name = "location_cn", length = 255)
    private String locationCn;

    @Column(name = "location_en", length = 255)
    private String locationEn;

    @Column(name = "speaker_cn", length = 255)
    private String speakerCn;

    @Column(name = "speaker_en", length = 255)
    private String speakerEn;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "is_pinned", nullable = false)
    private Boolean isPinned;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (status == null) {
            status = "published";
        }
        if (isPinned == null) {
            isPinned = false;
        }
        if (sortOrder == null) {
            sortOrder = 0;
        }
        if ("published".equals(status) && publishedAt == null) {
            publishedAt = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTitleCn() {
        return titleCn;
    }

    public void setTitleCn(String titleCn) {
        this.titleCn = titleCn;
    }

    public String getTitleEn() {
        return titleEn;
    }

    public void setTitleEn(String titleEn) {
        this.titleEn = titleEn;
    }

    public String getSummaryCn() {
        return summaryCn;
    }

    public void setSummaryCn(String summaryCn) {
        this.summaryCn = summaryCn;
    }

    public String getSummaryEn() {
        return summaryEn;
    }

    public void setSummaryEn(String summaryEn) {
        this.summaryEn = summaryEn;
    }

    public String getContentCn() {
        return contentCn;
    }

    public void setContentCn(String contentCn) {
        this.contentCn = contentCn;
    }

    public String getContentEn() {
        return contentEn;
    }

    public void setContentEn(String contentEn) {
        this.contentEn = contentEn;
    }

    public LocalDateTime getMeetingTime() {
        return meetingTime;
    }

    public void setMeetingTime(LocalDateTime meetingTime) {
        this.meetingTime = meetingTime;
    }

    public String getLocationCn() {
        return locationCn;
    }

    public void setLocationCn(String locationCn) {
        this.locationCn = locationCn;
    }

    public String getLocationEn() {
        return locationEn;
    }

    public void setLocationEn(String locationEn) {
        this.locationEn = locationEn;
    }

    public String getSpeakerCn() {
        return speakerCn;
    }

    public void setSpeakerCn(String speakerCn) {
        this.speakerCn = speakerCn;
    }

    public String getSpeakerEn() {
        return speakerEn;
    }

    public void setSpeakerEn(String speakerEn) {
        this.speakerEn = speakerEn;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getIsPinned() {
        return isPinned;
    }

    public void setIsPinned(Boolean pinned) {
        isPinned = pinned;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(LocalDateTime publishedAt) {
        this.publishedAt = publishedAt;
    }
}
