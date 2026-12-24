package com.research.portal.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class TrainingCourseScheduleRequest {

    @NotBlank
    @Size(max = 200)
    private String title;

    @Size(max = 200)
    private String teachers;

    @Size(max = 200)
    private String location;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTeachers() { return teachers; }
    public void setTeachers(String teachers) { this.teachers = teachers; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
}
