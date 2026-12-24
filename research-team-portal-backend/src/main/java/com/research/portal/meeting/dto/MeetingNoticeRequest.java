package com.research.portal.meeting.dto;

public class MeetingNoticeRequest {
    private String titleCn;
    private String titleEn;
    private String summaryCn;
    private String summaryEn;
    private String contentCn;
    private String contentEn;
    private String meetingTime;
    private String locationCn;
    private String locationEn;
    private String speakerCn;
    private String speakerEn;
    private String status;
    private Boolean isPinned;
    private Integer sortOrder;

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

    public String getMeetingTime() {
        return meetingTime;
    }

    public void setMeetingTime(String meetingTime) {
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
}
