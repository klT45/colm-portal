package com.research.portal.document.dto;

public class CreateSoftwareRequest {
    private String softwareName;
    private String downloadUrl;
    private String description;

    public String getSoftwareName() { return softwareName; }
    public void setSoftwareName(String softwareName) { this.softwareName = softwareName; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
