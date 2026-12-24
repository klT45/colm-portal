package com.research.portal.document;

import com.research.portal.document.dto.*;
import com.research.portal.document.entity.DocEntity;
import com.research.portal.document.entity.DocTypeEntity;
import com.research.portal.document.entity.SoftwareEntity;
import com.research.portal.document.repo.DocRepository;
import com.research.portal.document.repo.DocTypeRepository;
import com.research.portal.document.repo.SoftwareRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DocService {

    private final DocRepository docRepository;
    private final DocTypeRepository docTypeRepository;
    private final SoftwareRepository softwareRepository;

    public DocService(DocRepository docRepository, DocTypeRepository docTypeRepository, SoftwareRepository softwareRepository) {
        this.docRepository = docRepository;
        this.docTypeRepository = docTypeRepository;
        this.softwareRepository = softwareRepository;
    }

    // ========== DocType CRUD ==========

    public List<DocTypeDto> getAllDocTypes() {
        return docTypeRepository.findAll().stream()
                .map(e -> new DocTypeDto(e.getId(), e.getTypeName()))
                .collect(Collectors.toList());
    }

    @Transactional
    public DocTypeDto createDocType(String typeName) {
        DocTypeEntity entity = new DocTypeEntity();
        entity.setTypeName(typeName);
        docTypeRepository.save(entity);
        return new DocTypeDto(entity.getId(), entity.getTypeName());
    }

    @Transactional
    public void deleteDocType(Integer id) {
        docTypeRepository.deleteById(id);
    }

    // ========== Doc CRUD ==========

    public List<DocDto> getAllDocs() {
        return docRepository.findByIsDeletedFalse().stream()
                .map(this::toDocDto)
                .collect(Collectors.toList());
    }

    public List<DocDto> getDocsByTypeId(Integer typeId) {
        return docRepository.findByTypeIdAndIsDeletedFalse(typeId).stream()
                .map(this::toDocDto)
                .collect(Collectors.toList());
    }

    public DocDto getDocById(Integer id) {
        DocEntity entity = docRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));
        return toDocDto(entity);
    }

    @Transactional
    public DocDto createDoc(CreateDocRequest request) {
        DocEntity entity = new DocEntity();
        entity.setDocName(request.getDocName());
        entity.setDownloadUrl(request.getDownloadUrl());
        entity.setFileType(request.getFileType());
        entity.setTypeId(request.getTypeId());
        entity.setIsDeleted(false);
        docRepository.save(entity);
        return toDocDto(entity);
    }

    @Transactional
    public DocDto updateDoc(Integer id, UpdateDocRequest request) {
        DocEntity entity = docRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));

        if (request.getDocName() != null) entity.setDocName(request.getDocName());
        if (request.getDownloadUrl() != null) entity.setDownloadUrl(request.getDownloadUrl());
        if (request.getFileType() != null) entity.setFileType(request.getFileType());
        if (request.getTypeId() != null) entity.setTypeId(request.getTypeId());

        docRepository.save(entity);
        return toDocDto(entity);
    }

    @Transactional
    public void deleteDoc(Integer id) {
        DocEntity entity = docRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found: " + id));
        entity.setIsDeleted(true);
        docRepository.save(entity);
    }

    // ========== Software CRUD ==========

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

    // ========== Helper Methods ==========

    private DocDto toDocDto(DocEntity entity) {
        DocDto dto = new DocDto();
        dto.setId(entity.getId());
        dto.setDocName(entity.getDocName());
        dto.setDownloadUrl(entity.getDownloadUrl());
        dto.setFileType(entity.getFileType());
        dto.setTypeId(entity.getTypeId());
        dto.setUpdateTime(entity.getUpdateTime());
        dto.setIsDeleted(entity.getIsDeleted());
        dto.setCreateTime(entity.getCreateTime());

        docTypeRepository.findById(entity.getTypeId()).ifPresent(type -> dto.setTypeName(type.getTypeName()));
        return dto;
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
