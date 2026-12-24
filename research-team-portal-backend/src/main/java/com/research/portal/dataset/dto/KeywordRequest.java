package com.research.portal.dataset.dto;

import jakarta.validation.constraints.NotBlank;

public class KeywordRequest {
    @NotBlank
    private String name;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
