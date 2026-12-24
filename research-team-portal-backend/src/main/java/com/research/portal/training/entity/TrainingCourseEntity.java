package com.research.portal.training.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_curriculum")
public class TrainingCourseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "c_id")
    private Long id;

    @Column(name = "c_name", length = 200)
    private String name;

    @Column(name = "c_desc", length = 500)
    private String description;

    @Column(name = "c_delivery_format", length = 200)
    private String deliveryFormat;

    @Column(name = "c_target_audience", columnDefinition = "TEXT")
    private String targetAudience;

    @Column(name = "c_main_content", columnDefinition = "TEXT")
    private String mainContent;

    @Column(name = "c_learning_tasks", columnDefinition = "TEXT")
    private String learningTasks;

    @Column(name = "c_fee_description", columnDefinition = "TEXT")
    private String feeDescription;

    @Column(name = "c_admission_notice", columnDefinition = "TEXT")
    private String admissionNotice;

    @Column(name = "c_start_date")
    private LocalDateTime startDate;

    @Column(name = "c_end_date")
    private LocalDateTime endDate;

    @Column(name = "c_register_start_date")
    private LocalDateTime registerStartDate;

    @Column(name = "c_register_end_date")
    private LocalDateTime registerEndDate;

    @Column(name = "c_local", length = 200)
    private String location;

    @Column(name = "c_online", length = 1)
    private String online;

    @Column(name = "c_number_limit")
    private Integer numberLimit;

    @Column(name = "c_teachers", length = 200)
    private String teachers;

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDeliveryFormat() {
        return deliveryFormat;
    }

    public void setDeliveryFormat(String deliveryFormat) {
        this.deliveryFormat = deliveryFormat;
    }

    public String getTargetAudience() {
        return targetAudience;
    }

    public void setTargetAudience(String targetAudience) {
        this.targetAudience = targetAudience;
    }

    public String getMainContent() {
        return mainContent;
    }

    public void setMainContent(String mainContent) {
        this.mainContent = mainContent;
    }

    public String getLearningTasks() {
        return learningTasks;
    }

    public void setLearningTasks(String learningTasks) {
        this.learningTasks = learningTasks;
    }

    public String getFeeDescription() {
        return feeDescription;
    }

    public void setFeeDescription(String feeDescription) {
        this.feeDescription = feeDescription;
    }

    public String getAdmissionNotice() {
        return admissionNotice;
    }

    public void setAdmissionNotice(String admissionNotice) {
        this.admissionNotice = admissionNotice;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDateTime startDate) {
        this.startDate = startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDateTime endDate) {
        this.endDate = endDate;
    }

    public LocalDateTime getRegisterStartDate() {
        return registerStartDate;
    }

    public void setRegisterStartDate(LocalDateTime registerStartDate) {
        this.registerStartDate = registerStartDate;
    }

    public LocalDateTime getRegisterEndDate() {
        return registerEndDate;
    }

    public void setRegisterEndDate(LocalDateTime registerEndDate) {
        this.registerEndDate = registerEndDate;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getOnline() {
        return online;
    }

    public void setOnline(String online) {
        this.online = online;
    }

    public Integer getNumberLimit() {
        return numberLimit;
    }

    public void setNumberLimit(Integer numberLimit) {
        this.numberLimit = numberLimit;
    }

    public String getTeachers() {
        return teachers;
    }

    public void setTeachers(String teachers) {
        this.teachers = teachers;
    }
}
