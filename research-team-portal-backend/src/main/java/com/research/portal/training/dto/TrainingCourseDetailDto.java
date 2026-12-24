package com.research.portal.training.dto;

import java.util.ArrayList;
import java.util.List;

public class TrainingCourseDetailDto extends TrainingCourseDto {
    private String deliveryFormat;
    private String targetAudience;
    private String mainContent;
    private String learningTasks;
    private String feeDescription;
    private String admissionNotice;
    private List<TrainingCourseScheduleDto> schedules = new ArrayList<>();
    private List<TrainingMaterialDto> materials = new ArrayList<>();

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

    public List<TrainingCourseScheduleDto> getSchedules() {
        return schedules;
    }

    public void setSchedules(List<TrainingCourseScheduleDto> schedules) {
        this.schedules = schedules;
    }

    public List<TrainingMaterialDto> getMaterials() {
        return materials;
    }

    public void setMaterials(List<TrainingMaterialDto> materials) {
        this.materials = materials;
    }
}
