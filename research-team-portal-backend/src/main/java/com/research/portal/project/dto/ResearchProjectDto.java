package com.research.portal.project.dto;

import java.time.LocalDateTime;

public class ResearchProjectDto {
    private Integer id;
    private String projectName;
    private String role;
    private String fundingAgency;
    private Integer startYear;
    private Integer endYear;
    private String description;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    public ResearchProjectDto() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFundingAgency() { return fundingAgency; }
    public void setFundingAgency(String fundingAgency) { this.fundingAgency = fundingAgency; }

    public Integer getStartYear() { return startYear; }
    public void setStartYear(Integer startYear) { this.startYear = startYear; }

    public Integer getEndYear() { return endYear; }
    public void setEndYear(Integer endYear) { this.endYear = endYear; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }

    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
}
