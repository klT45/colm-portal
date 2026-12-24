package com.research.portal.document;

import com.research.portal.document.dto.*;
import com.research.portal.document.entity.SoftwareEntity;
import com.research.portal.document.repo.SoftwareRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SoftwareService {

    private final SoftwareRepository softwareRepository;

    public SoftwareService(SoftwareRepository softwareRepository) {
        this.softwareRepository = softwareRepository;
    }

    public List<SoftwareDto> getAllSoftware() {
        return softwareRepository.findAll().stream()
                .map(this::toSoftwareDto)
                .collect(Collectors.toList());
    }

    public SoftwareDto getSoftwareById(Integer id) {
        SoftwareEntity entity = softwareRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Software not found: " + id));
        return toSoftwareDto(entity);
    }

    @Transactional
    public SoftwareDto createSoftware(CreateSoftwareRequest request) {
        SoftwareEntity entity = new SoftwareEntity();
        entity.setSoftwareName(request.getSoftwareName());
        entity.setDownloadUrl(request.getDownloadUrl());
        entity.setDescription(request.getDescription());
        softwareRepository.save(entity);
        return toSoftwareDto(entity);
    }

    @Transactional
    public SoftwareDto updateSoftware(Integer id, UpdateSoftwareRequest request) {
        SoftwareEntity entity = softwareRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Software not found: " + id));

        if (request.getSoftwareName() != null) entity.setSoftwareName(request.getSoftwareName());
        if (request.getDownloadUrl() != null) entity.setDownloadUrl(request.getDownloadUrl());
        if (request.getDescription() != null) entity.setDescription(request.getDescription());

        softwareRepository.save(entity);
        return toSoftwareDto(entity);
    }

    @Transactional
    public void deleteSoftware(Integer id) {
        softwareRepository.deleteById(id);
    }

    private SoftwareDto toSoftwareDto(SoftwareEntity entity) {
        SoftwareDto dto = new SoftwareDto();
        dto.setId(entity.getId());
        dto.setSoftwareName(entity.getSoftwareName());
        dto.setDownloadUrl(entity.getDownloadUrl());
        dto.setDescription(entity.getDescription());
        dto.setCreateTime(entity.getCreateTime());
        dto.setUpdateTime(entity.getUpdateTime());
        return dto;
    }
}
