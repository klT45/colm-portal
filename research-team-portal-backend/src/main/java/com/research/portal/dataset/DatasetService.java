package com.research.portal.dataset;

import com.research.portal.dataset.dto.*;
import com.research.portal.dataset.entity.*;
import com.research.portal.dataset.repo.*;
import com.research.portal.document.FileDownloadUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.math.BigInteger;
import java.net.MalformedURLException;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DatasetService {

    private static final Logger log = LoggerFactory.getLogger(DatasetService.class);

    private final DatasetRepository datasetRepository;
    private final KeywordRepository keywordRepository;
    private final DatasetKeywordRepository datasetKeywordRepository;
    private final VariableRepository variableRepository;
    private final FileDownloadUtil fileDownloadUtil;

    public DatasetService(DatasetRepository datasetRepository,
                         KeywordRepository keywordRepository,
                         DatasetKeywordRepository datasetKeywordRepository,
                         VariableRepository variableRepository,
                         FileDownloadUtil fileDownloadUtil) {
        this.datasetRepository = datasetRepository;
        this.keywordRepository = keywordRepository;
        this.datasetKeywordRepository = datasetKeywordRepository;
        this.variableRepository = variableRepository;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    // ========== Dataset CRUD ==========

    public List<DatasetDto> getAllDatasets() {
        return searchDatasets(null, null, null, null);
    }

    public List<DatasetDto> searchDatasets(String keyword, String regionJson, List<Integer> years, List<String> variableNames) {
        List<Integer> safeYears = years == null ? Collections.emptyList() : years;
        List<String> safeVariableNames = variableNames == null ? Collections.emptyList() : variableNames;

        return datasetRepository.searchDatasets(
                        keyword,
                        regionJson,
                        safeYears,
                        safeYears.size(),
                        safeVariableNames,
                        safeVariableNames.size())
                .stream()
                .map(this::toDatasetDto)
                .collect(Collectors.toList());
    }

    public DatasetDto getDataset(String id) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dataset not found: " + id));
        return toDatasetDto(entity);
    }

    @Transactional
    public DatasetDto createDataset(CreateDatasetRequest request) {
        DatasetEntity entity = new DatasetEntity();
        entity.setId(request.getId());
        entity.setName(request.getName());
        entity.setDescription(request.getDescription());
        entity.setLongDescription(request.getLongDescription());
        entity.setAccessLevel(request.getAccessLevel());
        entity.setImageUrl(request.getImageUrl());
        entity.setIntroImageUrl(request.getIntroImageUrl());
        entity.setPreviewImageUrl(request.getPreviewImageUrl());
        entity.setResolution(request.getResolution());
        entity.setCitation(request.getCitation());
        entity.setDownloadUrl(request.getDownloadUrl());
        entity.setVisualizationUrl(request.getVisualizationUrl());
        entity.setDocumentationUrl(request.getDocumentationUrl());
        entity.setStartYear(request.getStartYear());
        entity.setEndYear(request.getEndYear());
        entity.setRegions(request.getRegions());
        entity.setFeatures(request.getFeatures());

        datasetRepository.save(entity);
        return toDatasetDto(entity);
    }

    @Transactional
    public DatasetDto updateDataset(String id, CreateDatasetRequest request) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dataset not found: " + id));

        entity.setName(request.getName());
        entity.setDescription(request.getDescription());
        entity.setLongDescription(request.getLongDescription());
        entity.setAccessLevel(request.getAccessLevel());
        entity.setImageUrl(request.getImageUrl());
        entity.setIntroImageUrl(request.getIntroImageUrl());
        entity.setPreviewImageUrl(request.getPreviewImageUrl());
        entity.setResolution(request.getResolution());
        entity.setCitation(request.getCitation());
        entity.setDownloadUrl(request.getDownloadUrl());
        entity.setVisualizationUrl(request.getVisualizationUrl());
        entity.setDocumentationUrl(request.getDocumentationUrl());
        entity.setStartYear(request.getStartYear());
        entity.setEndYear(request.getEndYear());
        entity.setRegions(request.getRegions());
        entity.setFeatures(request.getFeatures());

        datasetRepository.save(entity);
        return toDatasetDto(entity);
    }

    @Transactional
    public DatasetDto patchDataset(String id, UpdateDatasetRequest request) {
        DatasetEntity entity = datasetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dataset not found: " + id));

        if (request.getDescription() != null) entity.setDescription(request.getDescription());
        if (request.getLongDescription() != null) entity.setLongDescription(request.getLongDescription());
        if (request.getAccessLevel() != null) entity.setAccessLevel(request.getAccessLevel());
        if (request.getImageUrl() != null) entity.setImageUrl(request.getImageUrl());
        if (request.getIntroImageUrl() != null) entity.setIntroImageUrl(request.getIntroImageUrl());
        if (request.getPreviewImageUrl() != null) entity.setPreviewImageUrl(request.getPreviewImageUrl());
        if (request.getDownloadUrl() != null) entity.setDownloadUrl(request.getDownloadUrl());
        if (request.getDocumentationUrl() != null) entity.setDocumentationUrl(request.getDocumentationUrl());

        datasetRepository.save(entity);
        return toDatasetDto(entity);
    }

    @Transactional
    public void deleteDataset(String id) {
        datasetRepository.deleteById(id);
    }

    // ========== Keyword CRUD ==========

    public List<KeywordDto> getAllKeywords() {
        return keywordRepository.findAll().stream()
                .map(k -> new KeywordDto(k.getId(), k.getName()))
                .collect(Collectors.toList());
    }

    @Transactional
    public KeywordDto createKeyword(String name) {
        KeywordEntity entity = new KeywordEntity();
        entity.setName(name);
        keywordRepository.save(entity);
        return new KeywordDto(entity.getId(), entity.getName());
    }

    @Transactional
    public void deleteKeyword(Integer id) {
        keywordRepository.deleteById(id);
    }

    // ========== Dataset-Keyword Relations ==========

    @Transactional
    public void addKeywordToDataset(String datasetId, Integer keywordId) {
        DatasetKeywordEntity dk = new DatasetKeywordEntity();
        dk.setDatasetId(datasetId);
        dk.setKeywordId(keywordId);
        datasetKeywordRepository.save(dk);
    }

    @Transactional
    public void removeKeywordFromDataset(String datasetId, Integer keywordId) {
        DatasetKeywordId id = new DatasetKeywordId(datasetId, keywordId);
        datasetKeywordRepository.deleteById(id);
    }

    public List<KeywordDto> getKeywordsForDataset(String datasetId) {
        return datasetKeywordRepository.findByDatasetId(datasetId).stream()
                .map(dk -> keywordRepository.findById(dk.getKeywordId()).orElse(null))
                .filter(k -> k != null)
                .map(k -> new KeywordDto(k.getId(), k.getName()))
                .collect(Collectors.toList());
    }

    // ========== Variable CRUD ==========

    public List<VariableDto> getVariablesForDataset(String datasetId) {
        return variableRepository.findByDatasetIdOrderByYearAsc(datasetId).stream()
                .map(this::toVariableDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public VariableDto createVariable(CreateVariableRequest request) {
        VariableEntity entity = new VariableEntity();
        entity.setDatasetId(request.getDatasetId());
        entity.setName(request.getName());
        entity.setDescription(request.getDescription());
        entity.setUnit(request.getUnit());
        entity.setYear(request.getYear());
        entity.setFilename(request.getFilename());
        entity.setSize(request.getSize() != null ? java.math.BigInteger.valueOf(request.getSize()) : null);
        entity.setDownloadUrl(request.getDownloadUrl());
        variableRepository.save(entity);
        return toVariableDto(entity);
    }

    @Transactional
    public VariableDto updateVariable(Integer id, CreateVariableRequest request) {
        VariableEntity entity = variableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Variable not found: " + id));

        entity.setName(request.getName());
        entity.setDescription(request.getDescription());
        entity.setUnit(request.getUnit());
        entity.setYear(request.getYear());
        entity.setFilename(request.getFilename());
        entity.setSize(request.getSize() != null ? java.math.BigInteger.valueOf(request.getSize()) : null);
        entity.setDownloadUrl(request.getDownloadUrl());
        variableRepository.save(entity);
        return toVariableDto(entity);
    }

    @Transactional
    public VariableDto patchVariable(Integer id, UpdateVariableRequest request) {
        VariableEntity entity = variableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Variable not found: " + id));

        if (request.getName() != null) entity.setName(request.getName());
        if (request.getDescription() != null) entity.setDescription(request.getDescription());
        if (request.getUnit() != null) entity.setUnit(request.getUnit());
        if (request.getFilename() != null) entity.setFilename(request.getFilename());
        if (request.getSize() != null) entity.setSize(java.math.BigInteger.valueOf(request.getSize()));
        if (request.getDownloadUrl() != null) entity.setDownloadUrl(request.getDownloadUrl());

        variableRepository.save(entity);
        return toVariableDto(entity);
    }

    @Transactional
    public void deleteVariable(Integer id) {
        variableRepository.deleteById(id);
    }

    // ========== Query by Filter ==========

    public List<DatasetDto> getDatasetsByKeyword(String keywordName) {
        return searchDatasets(keywordName, null, null, null);
    }

    public List<DatasetDto> getDatasetsByRegion(String regionJson) {
        return searchDatasets(null, regionJson, null, null);
    }

    public List<Integer> getYearsForDataset(String datasetId) {
        return variableRepository.findDistinctYearsByDatasetId(datasetId);
    }

    public List<String> getVariableNamesForDataset(String datasetId) {
        return variableRepository.findDistinctNamesByDatasetId(datasetId);
    }

    // ========== File Download ==========

    public DatasetFileResource getVariableFileAsResource(String datasetId, Integer variableId) throws MalformedURLException {
        VariableEntity entity = variableRepository.findById(variableId).orElse(null);
        if (entity == null) {
            log.warn("Dataset file not found in metadata: requestDatasetId={}, variableId={}", datasetId, variableId);
            return null;
        }
        if (!entity.getDatasetId().equals(datasetId)) {
            log.warn("Dataset file ownership mismatch: requestDatasetId={}, actualDatasetId={}, variableId={}",
                    datasetId, entity.getDatasetId(), variableId);
            return null;
        }

        String relativePath = buildVariableFilePath(entity);
        log.info("Dataset download request: variableId={}, filename={}, downloadUrl={}, relativePath={}",
                variableId, entity.getFilename(), entity.getDownloadUrl(), relativePath);
        Resource resource = fileDownloadUtil.getFileAsResource(relativePath);
        if (resource == null || !resource.exists()) {
            log.warn("Dataset file not found on disk: variableId={}, resolved basePath={}, relativePath={}",
                    variableId, fileDownloadUtil.getBasePath(), relativePath);
        }
        return new DatasetFileResource(resource, entity.getFilename());
    }

    private String buildVariableFilePath(VariableEntity entity) {
        String downloadUrl = entity.getDownloadUrl();
        if (downloadUrl == null || downloadUrl.isBlank()) {
            return null;
        }
        return downloadUrl.startsWith("/uploads/")
                ? downloadUrl
                : "data/dataset/" + downloadUrl;
    }

    private Resource getVariableFileResource(VariableEntity entity) throws MalformedURLException {
        return fileDownloadUtil.getFileAsResource(buildVariableFilePath(entity));
    }

    private BigInteger resolveVariableSize(VariableEntity entity) {
        BigInteger size = entity.getSize();
        if (size != null && size.signum() > 0) {
            return size;
        }

        try {
            Resource resource = getVariableFileResource(entity);
            if (resource != null && resource.exists()) {
                return BigInteger.valueOf(resource.contentLength());
            }
        } catch (IOException ex) {
            log.warn("Failed to resolve dataset file size: variableId={}, downloadUrl={}",
                    entity.getId(), entity.getDownloadUrl(), ex);
        }

        return size;
    }

    public static class DatasetFileResource {
        private final Resource resource;
        private final String filename;

        public DatasetFileResource(Resource resource, String filename) {
            this.resource = resource;
            this.filename = filename;
        }

        public Resource getResource() {
            return resource;
        }

        public String getFilename() {
            return filename;
        }
    }

    // ========== Helper Methods ==========

    private DatasetDto toDatasetDto(DatasetEntity entity) {
        DatasetDto dto = new DatasetDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setLongDescription(entity.getLongDescription());
        dto.setAccessLevel(entity.getAccessLevel());
        dto.setImageUrl(entity.getImageUrl());
        dto.setIntroImageUrl(entity.getIntroImageUrl());
        dto.setPreviewImageUrl(entity.getPreviewImageUrl());
        dto.setResolution(entity.getResolution());
        dto.setCitation(entity.getCitation());
        dto.setDownloadUrl(entity.getDownloadUrl());
        dto.setVisualizationUrl(entity.getVisualizationUrl());
        dto.setDocumentationUrl(entity.getDocumentationUrl());
        dto.setStartYear(entity.getStartYear());
        dto.setEndYear(entity.getEndYear());
        dto.setRegions(entity.getRegions());
        dto.setFeatures(entity.getFeatures());
        List<String> keywordNames = getKeywordsForDataset(entity.getId()).stream()
                .map(KeywordDto::getName)
                .collect(Collectors.toList());
        dto.setKeywords(keywordNames);
        return dto;
    }

    private VariableDto toVariableDto(VariableEntity entity) {
        VariableDto dto = new VariableDto();
        dto.setId(entity.getId());
        dto.setDatasetId(entity.getDatasetId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setUnit(entity.getUnit());
        dto.setYear(entity.getYear());
        dto.setFilename(entity.getFilename());
        dto.setSize(resolveVariableSize(entity));
        dto.setDownloadUrl(entity.getDownloadUrl());
        return dto;
    }
}
