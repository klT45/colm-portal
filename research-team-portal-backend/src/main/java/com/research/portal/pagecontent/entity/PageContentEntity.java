package com.research.portal.pagecontent.entity;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "page_contents", uniqueConstraints = @UniqueConstraint(name = "uk_page_contents_page_key", columnNames = "page_key"))
public class PageContentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "page_key", nullable = false, length = 128)
    private String pageKey;

    @Lob
    @Column(name = "draft_content_json", nullable = false)
    private String draftContentJson;

    @Lob
    @Column(name = "published_content_json")
    private String publishedContentJson;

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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
