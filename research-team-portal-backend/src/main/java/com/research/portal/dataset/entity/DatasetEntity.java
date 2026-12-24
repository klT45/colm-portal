package com.research.portal.dataset.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "datasets")
public class DatasetEntity {

    @Id
    @Column(length = 50)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "long_description", columnDefinition = "TEXT")
    private String longDescription;

    @Column(name = "access_level", length = 20)
    private String accessLevel = "Public";

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "intro_image_url", length = 500)
    private String introImageUrl;

    @Column(name = "preview_image_url", length = 500)
    private String previewImageUrl;

    @Column(length = 100)
    private String resolution;

    @Column(columnDefinition = "TEXT")
    private String citation;

    @Column(name = "download_url", length = 500)
    private String downloadUrl;

    @Column(name = "visualization_url", length = 500)
    private String visualizationUrl;

    @Column(name = "documentation_url", length = 500)
    private String documentationUrl;

    @Column(name = "start_year")
    private Integer startYear;

    @Column(name = "end_year")
    private Integer endYear;

    @Column(columnDefinition = "JSON")
    private String regions;

    @Column(columnDefinition = "JSON")
    private String features;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLongDescription() { return longDescription; }
    public void setLongDescription(String longDescription) { this.longDescription = longDescription; }

    public String getAccessLevel() { return accessLevel; }
    public void setAccessLevel(String accessLevel) { this.accessLevel = accessLevel; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getIntroImageUrl() { return introImageUrl; }
    public void setIntroImageUrl(String introImageUrl) { this.introImageUrl = introImageUrl; }

    public String getPreviewImageUrl() { return previewImageUrl; }
    public void setPreviewImageUrl(String previewImageUrl) { this.previewImageUrl = previewImageUrl; }

    public String getResolution() { return resolution; }
    public void setResolution(String resolution) { this.resolution = resolution; }

    public String getCitation() { return citation; }
    public void setCitation(String citation) { this.citation = citation; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }

    public String getVisualizationUrl() { return visualizationUrl; }
    public void setVisualizationUrl(String visualizationUrl) { this.visualizationUrl = visualizationUrl; }

    public String getDocumentationUrl() { return documentationUrl; }
    public void setDocumentationUrl(String documentationUrl) { this.documentationUrl = documentationUrl; }

    public Integer getStartYear() { return startYear; }
    public void setStartYear(Integer startYear) { this.startYear = startYear; }

    public Integer getEndYear() { return endYear; }
    public void setEndYear(Integer endYear) { this.endYear = endYear; }

    public String getRegions() { return regions; }
    public void setRegions(String regions) { this.regions = regions; }

    public String getFeatures() { return features; }
    public void setFeatures(String features) { this.features = features; }
}
