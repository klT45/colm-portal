package com.research.portal.pagecontent.dto;

import java.time.Instant;

public class PageContentDto {
    private String pageKey;
    private String draftContentJson;
    private String publishedContentJson;
    private Boolean published;
    private Instant updatedAt;

    public String getPageKey() {
        return pageKey;
    }

    public void setPageKey(String pageKey) {
        this.pageKey = pageKey;
    }

    public String getDraftContentJson() {
        return draftContentJson;
    }

    public void setDraftContentJson(String draftContentJson) {
        this.draftContentJson = draftContentJson;
    }

    public String getPublishedContentJson() {
        return publishedContentJson;
    }

    public void setPublishedContentJson(String publishedContentJson) {
        this.publishedContentJson = publishedContentJson;
    }

    public Boolean getPublished() {
        return published;
    }

    public void setPublished(Boolean published) {
        this.published = published;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
