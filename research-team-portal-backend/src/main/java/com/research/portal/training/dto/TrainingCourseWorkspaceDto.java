package com.research.portal.training.dto;

import java.util.ArrayList;
import java.util.List;

public class TrainingCourseWorkspaceDto {
    private TrainingCourseDetailDto course;
    private TrainingRegistrationStatusDto registration;
    private List<TrainingAssignmentSubmissionDto> submissions = new ArrayList<>();

    public TrainingCourseDetailDto getCourse() { return course; }
    public void setCourse(TrainingCourseDetailDto course) { this.course = course; }
    public TrainingRegistrationStatusDto getRegistration() { return registration; }
    public void setRegistration(TrainingRegistrationStatusDto registration) { this.registration = registration; }
    public List<TrainingAssignmentSubmissionDto> getSubmissions() { return submissions; }
    public void setSubmissions(List<TrainingAssignmentSubmissionDto> submissions) { this.submissions = submissions; }
}
