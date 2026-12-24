package com.research.portal.training.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class UpdateTrainingRegistrationReviewRequest {

    @Pattern(regexp = "-1|0|1|2|3")
    private String reviewStatus;

    @Size(max = 500)
    private String reviewMark;

    public String getReviewStatus() {
        return reviewStatus;
    }

    public void setReviewStatus(String reviewStatus) {
        this.reviewStatus = reviewStatus;
    }

    public String getReviewMark() {
        return reviewMark;
    }

    public void setReviewMark(String reviewMark) {
        this.reviewMark = reviewMark;
    }
}
