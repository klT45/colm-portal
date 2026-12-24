package com.research.portal.dataset.dto;

import java.math.BigInteger;

public class VariableDto {
    private Integer id;
    private String datasetId;
    private String name;
    private String description;
    private String unit;
    private Integer year;
    private String filename;
    private BigInteger size;
    private String downloadUrl;

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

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

    public BigInteger getSize() { return size; }
    public void setSize(BigInteger size) { this.size = size; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }
}
