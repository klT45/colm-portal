package com.research.portal.dataset.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "dataset_keywords")
@IdClass(DatasetKeywordId.class)
public class DatasetKeywordEntity {

    @Id
    @Column(name = "dataset_id", length = 50)
    private String datasetId;

    @Id
    @Column(name = "keyword_id")
    private Integer keywordId;

    // Getters and Setters
    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public Integer getKeywordId() { return keywordId; }
    public void setKeywordId(Integer keywordId) { this.keywordId = keywordId; }
}
