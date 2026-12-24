package com.research.portal.model.dto;

import java.util.ArrayList;
import java.util.List;

public class ModelFileDto {

    private Integer id;
    private String fileName;
    private String fileType;
    private String fileUrl;
    private String description;
    private String accessLevel;
    private Integer sortOrder;
    private Integer parentId;
    private Boolean isDirectory;
    private List<ModelFileDto> children;

    public ModelFileDto() {
        this.children = new ArrayList<>();
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }

    public String getFileUrl() { return fileUrl; }
    public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getAccessLevel() { return accessLevel; }
    public void setAccessLevel(String accessLevel) { this.accessLevel = accessLevel; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public Integer getParentId() { return parentId; }
    public void setParentId(Integer parentId) { this.parentId = parentId; }

    public Boolean getIsDirectory() { return isDirectory; }
    public void setIsDirectory(Boolean isDirectory) { this.isDirectory = isDirectory; }

    public List<ModelFileDto> getChildren() { return children; }
    public void setChildren(List<ModelFileDto> children) { this.children = children; }
}
