package com.research.portal.document.dto;

import java.time.LocalDateTime;

public class SoftwareDto {
    private Integer id;
    private String softwareName;
    private String downloadUrl;
    private String description;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    public SoftwareDto() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getSoftwareName() { return softwareName; }
    public void setSoftwareName(String softwareName) { this.softwareName = softwareName; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }

    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
}
