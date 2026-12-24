package com.research.portal.training.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_curriculum_work")
public class TrainingMaterialEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cw_id")
    private Long id;

    @Column(name = "c_id")
    private Long courseId;

    @Column(name = "r_id")
    private Long uploaderId;

    @Column(name = "cf_path", length = 200)
    private String filePath;

    @Column(name = "cf_original_name", length = 255)
    private String originalFilename;

    @Column(name = "cf_content_type", length = 120)
    private String contentType;

    @Column(name = "cf_file_size")
    private Long fileSize;

    @Column(name = "cf_upload_time")
    private LocalDateTime uploadTime;

    public Long getId() {
        return id;
    }

    public Long getCourseId() {
        return courseId;
    }

    public Long getUploaderId() {
        return uploaderId;
    }

    public void setCourseId(Long courseId) { this.courseId = courseId; }

    public void setUploaderId(Long uploaderId) { this.uploaderId = uploaderId; }

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) { this.filePath = filePath; }

    public String getOriginalFilename() { return originalFilename; }

    public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }

    public String getContentType() { return contentType; }

    public void setContentType(String contentType) { this.contentType = contentType; }

    public Long getFileSize() { return fileSize; }

    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }

    public LocalDateTime getUploadTime() {
        return uploadTime;
    }

    public void setUploadTime(LocalDateTime uploadTime) { this.uploadTime = uploadTime; }
}
