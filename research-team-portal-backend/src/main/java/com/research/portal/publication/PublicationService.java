package com.research.portal.publication;

import com.research.portal.publication.dto.PublicationDto;
import com.research.portal.publication.entity.PublicationEntity;
import com.research.portal.publication.repo.PublicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PublicationService {

    private final PublicationRepository repository;

    public PublicationService(PublicationRepository repository) {
        this.repository = repository;
    }

    public List<PublicationDto> getAllPublications() {
        return repository.findAllByOrderByYearDesc().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<PublicationDto> getPublicationsByType(String type) {
        return repository.findByPublicationTypeOrderByYearDesc(type).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public PublicationDto getPublicationById(Integer id) {
        PublicationEntity entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Publication not found: " + id));
        return toDto(entity);
    }

    @Transactional
    public PublicationDto createPublication(PublicationEntity entity) {
        entity.setId(null);
        repository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public PublicationDto updatePublication(Integer id, PublicationEntity updated) {
        PublicationEntity entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Publication not found: " + id));

        if (updated.getPublicationType() != null) entity.setPublicationType(updated.getPublicationType());
        if (updated.getTitle() != null) entity.setTitle(updated.getTitle());
        if (updated.getAuthors() != null) entity.setAuthors(updated.getAuthors());
        if (updated.getYear() != null) entity.setYear(updated.getYear());
        if (updated.getSource() != null) entity.setSource(updated.getSource());
        if (updated.getUrl() != null) entity.setUrl(updated.getUrl());
        if (updated.getJournal() != null) entity.setJournal(updated.getJournal());
        if (updated.getVolume() != null) entity.setVolume(updated.getVolume());
        if (updated.getPages() != null) entity.setPages(updated.getPages());
        if (updated.getDoi() != null) entity.setDoi(updated.getDoi());

        repository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public void deletePublication(Integer id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Publication not found: " + id);
        }
        repository.deleteById(id);
    }

    private PublicationDto toDto(PublicationEntity entity) {
        PublicationDto dto = new PublicationDto();
        dto.setId(entity.getId());
        dto.setPublicationType(entity.getPublicationType());
        dto.setTitle(entity.getTitle());
        dto.setAuthors(entity.getAuthors());
        dto.setYear(entity.getYear());
        dto.setSource(entity.getSource());
        dto.setUrl(entity.getUrl());
        dto.setJournal(entity.getJournal());
        dto.setVolume(entity.getVolume());
        dto.setPages(entity.getPages());
        dto.setDoi(entity.getDoi());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
