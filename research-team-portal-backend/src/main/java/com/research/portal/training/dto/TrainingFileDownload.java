package com.research.portal.training.dto;

import org.springframework.core.io.Resource;

public record TrainingFileDownload(Resource resource, String filename, String contentType, long size) {
}
