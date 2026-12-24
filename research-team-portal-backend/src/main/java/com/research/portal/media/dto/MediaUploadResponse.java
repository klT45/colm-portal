package com.research.portal.media.dto;

public class MediaUploadResponse {
    private String url;
    private String relativePath;
    private String filename;
    private Long size;
    private String extension;

    public MediaUploadResponse() {
    }

    public MediaUploadResponse(String url, String relativePath, String filename, Long size, String extension) {
        this.url = url;
        this.relativePath = relativePath;
        this.filename = filename;
        this.size = size;
        this.extension = extension;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getRelativePath() {
        return relativePath;
    }

    public void setRelativePath(String relativePath) {
        this.relativePath = relativePath;
    }

    public String getFilename() {
        return filename;
    }

    public void setFilename(String filename) {
        this.filename = filename;
    }

    public Long getSize() {
        return size;
    }

    public void setSize(Long size) {
        this.size = size;
    }

    public String getExtension() {
        return extension;
    }

    public void setExtension(String extension) {
        this.extension = extension;
    }
}
