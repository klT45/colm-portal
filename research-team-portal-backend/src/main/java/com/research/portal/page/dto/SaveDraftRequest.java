package com.research.portal.page.dto;

import jakarta.validation.constraints.NotBlank;

public class SaveDraftRequest {

    @NotBlank
    private String schemaJson;

    public String getSchemaJson() {
        return schemaJson;
    }

    public void setSchemaJson(String schemaJson) {
        this.schemaJson = schemaJson;
    }
}
