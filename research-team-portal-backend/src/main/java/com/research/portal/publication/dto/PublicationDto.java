package com.research.portal.publication.dto;

import java.time.LocalDateTime;

public class PublicationDto {
    private Integer id;
    private String publicationType;
    private String title;
    private String authors;
    private Integer year;
    private String source;
    private String url;
    private String journal;
    private String volume;
    private String pages;
    private String doi;
    private LocalDateTime createdAt;

    public PublicationDto() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getPublicationType() { return publicationType; }
    public void setPublicationType(String publicationType) { this.publicationType = publicationType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAuthors() { return authors; }
    public void setAuthors(String authors) { this.authors = authors; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getJournal() { return journal; }
    public void setJournal(String journal) { this.journal = journal; }

    public String getVolume() { return volume; }
    public void setVolume(String volume) { this.volume = volume; }

    public String getPages() { return pages; }
    public void setPages(String pages) { this.pages = pages; }

    public String getDoi() { return doi; }
    public void setDoi(String doi) { this.doi = doi; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
