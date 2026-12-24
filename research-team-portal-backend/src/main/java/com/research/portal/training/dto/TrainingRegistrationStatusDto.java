package com.research.portal.training.dto;

import java.time.Instant;

public class TrainingRegistrationStatusDto {
    private Long id;
    private Long courseId;
    private String courseName;
    private String name;
    private String reviewStatus;
    private String reviewMark;
    private Instant reviewAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
    public String getReviewMark() { return reviewMark; }
    public void setReviewMark(String reviewMark) { this.reviewMark = reviewMark; }
    public Instant getReviewAt() { return reviewAt; }
    public void setReviewAt(Instant reviewAt) { this.reviewAt = reviewAt; }
}
