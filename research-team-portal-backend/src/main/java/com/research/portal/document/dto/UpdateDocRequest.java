package com.research.portal.document.dto;

public class UpdateDocRequest {
    private String docName;
    private String downloadUrl;
    private String fileType;
    private Integer typeId;

    public String getDocName() { return docName; }
    public void setDocName(String docName) { this.docName = docName; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }

    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }

    public Integer getTypeId() { return typeId; }
    public void setTypeId(Integer typeId) { this.typeId = typeId; }
}
