package com.research.portal.project.dto;

public class UpdateResearchProjectRequest {
    private String projectName;
    private String role;
    private String fundingAgency;
    private Integer startYear;
    private Integer endYear;
    private boolean endYearProvided;
    private String description;

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFundingAgency() { return fundingAgency; }
    public void setFundingAgency(String fundingAgency) { this.fundingAgency = fundingAgency; }

    public Integer getStartYear() { return startYear; }
    public void setStartYear(Integer startYear) { this.startYear = startYear; }

    public Integer getEndYear() { return endYear; }
    public void setEndYear(Integer endYear) {
        this.endYear = endYear;
        this.endYearProvided = true;
    }
    public boolean hasEndYear() { return endYearProvided; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
