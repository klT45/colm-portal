package com.research.portal.training.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public class TrainingCourseRequest {

    @NotBlank
    @Size(max = 200)
    private String name;

    @Size(max = 500)
    private String description;

    @Size(max = 200)
    private String deliveryFormat;

    @Size(max = 10000)
    private String targetAudience;

    @Size(max = 10000)
    private String mainContent;

    @Size(max = 10000)
    private String learningTasks;

    @Size(max = 10000)
    private String feeDescription;

    @Size(max = 10000)
    private String admissionNotice;

    private LocalDateTime startDate;

    private LocalDateTime endDate;

    private LocalDateTime registerStartDate;

    private LocalDateTime registerEndDate;

    @Size(max = 200)
    private String location;

    private Boolean online;

    @Min(0)
    private Integer numberLimit;

    @Size(max = 200)
    private String teachers;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getDeliveryFormat() { return deliveryFormat; }
    public void setDeliveryFormat(String deliveryFormat) { this.deliveryFormat = deliveryFormat; }
    public String getTargetAudience() { return targetAudience; }
    public void setTargetAudience(String targetAudience) { this.targetAudience = targetAudience; }
    public String getMainContent() { return mainContent; }
    public void setMainContent(String mainContent) { this.mainContent = mainContent; }
    public String getLearningTasks() { return learningTasks; }
    public void setLearningTasks(String learningTasks) { this.learningTasks = learningTasks; }
    public String getFeeDescription() { return feeDescription; }
    public void setFeeDescription(String feeDescription) { this.feeDescription = feeDescription; }
    public String getAdmissionNotice() { return admissionNotice; }
    public void setAdmissionNotice(String admissionNotice) { this.admissionNotice = admissionNotice; }
    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }
    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }
    public LocalDateTime getRegisterStartDate() { return registerStartDate; }
    public void setRegisterStartDate(LocalDateTime registerStartDate) { this.registerStartDate = registerStartDate; }
    public LocalDateTime getRegisterEndDate() { return registerEndDate; }
    public void setRegisterEndDate(LocalDateTime registerEndDate) { this.registerEndDate = registerEndDate; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Boolean getOnline() { return online; }
    public void setOnline(Boolean online) { this.online = online; }
    public Integer getNumberLimit() { return numberLimit; }
    public void setNumberLimit(Integer numberLimit) { this.numberLimit = numberLimit; }
    public String getTeachers() { return teachers; }
    public void setTeachers(String teachers) { this.teachers = teachers; }
}
