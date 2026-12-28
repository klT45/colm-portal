package com.research.portal.publication;

import com.research.portal.publication.dto.PublicationDto;
import com.research.portal.publication.dto.SavePublicationRequest;
import com.research.portal.publication.entity.PublicationEntity;
import com.research.portal.publication.repo.PublicationRepository;
import jakarta.persistence.EntityNotFoundException;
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
                .orElseThrow(() -> new EntityNotFoundException("Publication not found: " + id));
        return toDto(entity);
    }

    @Transactional
    public PublicationDto createPublication(SavePublicationRequest request) {
        return save(new PublicationEntity(), request);
    }

    @Transactional
    public PublicationDto updatePublication(Integer id, SavePublicationRequest request) {
        PublicationEntity entity = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Publication not found: " + id));

        return save(entity, request);
    }

    private PublicationDto save(PublicationEntity entity, SavePublicationRequest request) {
        if (request.publicationType() != null) entity.setPublicationType(request.publicationType());
        if (request.title() != null) entity.setTitle(request.title());
        if (request.authors() != null) entity.setAuthors(request.authors());
        if (request.year() != null) entity.setYear(request.year());
        if (request.source() != null) entity.setSource(request.source());
        if (request.url() != null) entity.setUrl(request.url());
        if (request.journal() != null) entity.setJournal(request.journal());
        if (request.volume() != null) entity.setVolume(request.volume());
        if (request.pages() != null) entity.setPages(request.pages());
        if (request.doi() != null) entity.setDoi(request.doi());

        return toDto(repository.save(entity));
    }

    @Transactional
    public void deletePublication(Integer id) {
        if (!repository.existsById(id)) {
            throw new EntityNotFoundException("Publication not found: " + id);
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
