package com.research.portal.model.dto;

import java.time.LocalDateTime;

public class ModelDto {

    private Integer id;
    private String name;
    private String fullName;
    private String description;
    private String version;
    private String coverImageUrl;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private java.util.List<ModelFileDto> files;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }

    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }

    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }

    public java.util.List<ModelFileDto> getFiles() { return files; }
    public void setFiles(java.util.List<ModelFileDto> files) { this.files = files; }
}
