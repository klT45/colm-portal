package com.research.portal.publication.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.groups.Default;

public record SavePublicationRequest(
        @NotNull(groups = Create.class) @Pattern(regexp = "(?s).*\\S.*") String publicationType,
        @NotNull(groups = Create.class) @Pattern(regexp = "(?s).*\\S.*") String title,
        String authors,
        Integer year,
        String source,
        String url,
        String journal,
        String volume,
        String pages,
        String doi
) {
    public interface Create extends Default {}
}
