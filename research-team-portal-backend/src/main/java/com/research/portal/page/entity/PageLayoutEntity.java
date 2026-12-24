package com.research.portal.page.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "page_layouts", uniqueConstraints = @UniqueConstraint(name = "uk_page_layouts_page_key", columnNames = "page_key"))
public class PageLayoutEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "page_key", nullable = false, length = 128)
    private String pageKey;

    @Lob
    @Column(name = "draft_schema_json", nullable = false)
    private String draftSchemaJson;

    @Lob
    @Column(name = "published_schema_json")
    private String publishedSchemaJson;

    @Column(name = "published", nullable = false)
    private Boolean published;

    @Column(name = "created_at", nullable = false, updatable = false, insertable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false, insertable = false, updatable = false)
    private Instant updatedAt;

    public Long getId() {
        return id;
    }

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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
