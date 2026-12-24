package com.research.portal.dataset.entity;

import jakarta.persistence.*;
import java.math.BigInteger;

@Entity
@Table(name = "variables")
public class VariableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "dataset_id", nullable = false, length = 50)
    private String datasetId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 50)
    private String unit;

    @Column(nullable = false)
    private Integer year;

    @Column(nullable = false)
    private String filename;

    @Column
    private BigInteger size;

    @Column(name = "download_url", length = 500)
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
