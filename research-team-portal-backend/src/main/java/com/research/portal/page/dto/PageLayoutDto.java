package com.research.portal.page.dto;

import java.time.Instant;

public class PageLayoutDto {
    private String pageKey;
    private String draftSchemaJson;
    private String publishedSchemaJson;
    private Boolean published;
    private Instant updatedAt;

    public String getPageKey() {
        return pageKey;
    }

    public void setPageKey(String pageKey) {
        this.pageKey = pageKey;
    }

    public String getDraftSchemaJson() {
        return draftSchemaJson;
    }

    public void setDraftSchemaJson(String draftSchemaJson) {
        this.draftSchemaJson = draftSchemaJson;
    }

    public String getPublishedSchemaJson() {
        return publishedSchemaJson;
    }

    public void setPublishedSchemaJson(String publishedSchemaJson) {
        this.publishedSchemaJson = publishedSchemaJson;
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
