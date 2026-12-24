package com.research.portal.dataset.dto;

import java.util.List;

public class DatasetDto {
    private String id;
    private String name;
    private String description;
    private String longDescription;
    private String accessLevel;
    private String imageUrl;
    private String introImageUrl;
    private String previewImageUrl;
    private String resolution;
    private String citation;
    private String downloadUrl;
    private String visualizationUrl;
    private String documentationUrl;
    private Integer startYear;
    private Integer endYear;
    private String regions;
    private String features;
    private List<String> keywords;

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

    public List<String> getKeywords() { return keywords; }
    public void setKeywords(List<String> keywords) { this.keywords = keywords; }
}
