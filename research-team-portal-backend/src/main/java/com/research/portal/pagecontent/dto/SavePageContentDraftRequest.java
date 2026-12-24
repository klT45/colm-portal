package com.research.portal.pagecontent.dto;

import jakarta.validation.constraints.NotBlank;

public class SavePageContentDraftRequest {
    @NotBlank
    private String contentJson;

    public String getContentJson() {
        return contentJson;
    }

    public void setContentJson(String contentJson) {
        this.contentJson = contentJson;
    }
}
