package com.research.portal.dataset.entity;

import java.io.Serializable;

public class DatasetKeywordId implements Serializable {
    private String datasetId;
    private Integer keywordId;

    public DatasetKeywordId() {}

    public DatasetKeywordId(String datasetId, Integer keywordId) {
        this.datasetId = datasetId;
        this.keywordId = keywordId;
    }

    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) { this.datasetId = datasetId; }

    public Integer getKeywordId() { return keywordId; }
    public void setKeywordId(Integer keywordId) { this.keywordId = keywordId; }
}
