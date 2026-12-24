package com.research.portal.dataset.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateVariableRequest {
    @NotBlank
    private String datasetId;

    @NotBlank
    private String name;

    private String description;
    private String unit;
    private Integer year;
    private String filename;
    private Long size;
    private String downloadUrl;

    // Getters and Setters
    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }

    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }

    public Long getSize() { return size; }
    public void setSize(Long size) { this.size = size; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }
}
