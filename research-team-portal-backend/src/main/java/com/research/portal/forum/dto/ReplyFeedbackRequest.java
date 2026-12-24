package com.research.portal.forum.dto;

public class ReplyFeedbackRequest {
    private String adminReply;
    private String status;

    public String getAdminReply() {
        return adminReply;
    }

    public void setAdminReply(String adminReply) {
        this.adminReply = adminReply;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
