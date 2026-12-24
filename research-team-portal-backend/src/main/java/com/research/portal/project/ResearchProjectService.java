package com.research.portal.project;

import com.research.portal.project.dto.*;
import com.research.portal.project.entity.ResearchProjectEntity;
import com.research.portal.project.repo.ResearchProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResearchProjectService {

    private final ResearchProjectRepository repository;

    public ResearchProjectService(ResearchProjectRepository repository) {
        this.repository = repository;
    }

    public List<ResearchProjectDto> getAllProjects() {
        return repository.findByIsDeletedFalse().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public ResearchProjectDto getProjectById(Integer id) {
        ResearchProjectEntity entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research project not found: " + id));
        return toDto(entity);
    }

    @Transactional
    public ResearchProjectDto createProject(CreateResearchProjectRequest request) {
        ResearchProjectEntity entity = new ResearchProjectEntity();
        entity.setProjectName(request.getProjectName());
        entity.setRole(request.getRole());
        entity.setFundingAgency(request.getFundingAgency());
        entity.setStartYear(request.getStartYear());
        entity.setEndYear(request.getEndYear());
        entity.setDescription(request.getDescription());
        entity.setIsDeleted(false);
        repository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public ResearchProjectDto updateProject(Integer id, UpdateResearchProjectRequest request) {
        ResearchProjectEntity entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research project not found: " + id));

        if (request.getProjectName() != null) entity.setProjectName(request.getProjectName());
        if (request.getRole() != null) entity.setRole(request.getRole());
        if (request.getFundingAgency() != null) entity.setFundingAgency(request.getFundingAgency());
        if (request.getStartYear() != null) entity.setStartYear(request.getStartYear());
        if (request.getEndYear() != null) entity.setEndYear(request.getEndYear());
        if (request.getDescription() != null) entity.setDescription(request.getDescription());

        repository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public void deleteProject(Integer id) {
        ResearchProjectEntity entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Research project not found: " + id));
        entity.setIsDeleted(true);
        repository.save(entity);
    }

    private ResearchProjectDto toDto(ResearchProjectEntity entity) {
        ResearchProjectDto dto = new ResearchProjectDto();
        dto.setId(entity.getId());
        dto.setProjectName(entity.getProjectName());
        dto.setRole(entity.getRole());
        dto.setFundingAgency(entity.getFundingAgency());
        dto.setStartYear(entity.getStartYear());
        dto.setEndYear(entity.getEndYear());
        dto.setDescription(entity.getDescription());
        dto.setCreateTime(entity.getCreateTime());
        dto.setUpdateTime(entity.getUpdateTime());
        return dto;
    }
}
