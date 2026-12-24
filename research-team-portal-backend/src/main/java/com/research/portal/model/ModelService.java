package com.research.portal.model;

import com.research.portal.document.FileDownloadUtil;
import com.research.portal.model.dto.*;
import com.research.portal.model.entity.ModelEntity;
import com.research.portal.model.entity.ModelFileEntity;
import com.research.portal.model.repo.ModelFileRepository;
import com.research.portal.model.repo.ModelRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.MalformedURLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ModelService {

    private static final Logger log = LoggerFactory.getLogger(ModelService.class);

    private final ModelRepository modelRepository;
    private final ModelFileRepository modelFileRepository;
    private final FileDownloadUtil fileDownloadUtil;

    public ModelService(ModelRepository modelRepository,
                        ModelFileRepository modelFileRepository,
                        FileDownloadUtil fileDownloadUtil) {
        this.modelRepository = modelRepository;
        this.modelFileRepository = modelFileRepository;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    // ========== Model CRUD ==========

    public List<ModelDto> getAllModels() {
        return modelRepository.findByIsDeletedFalse().stream()
                .map(this::toModelDto)
                .collect(Collectors.toList());
    }

    public ModelDto getModelById(Integer id) {
        ModelEntity entity = modelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Model not found: " + id));
        return toModelDto(entity);
    }

    @Transactional
    public ModelDto createModel(CreateModelRequest request) {
        ModelEntity entity = new ModelEntity();
        entity.setName(request.getName());
        entity.setFullName(request.getFullName());
        entity.setDescription(request.getDescription());
        entity.setVersion(request.getVersion());
        entity.setCoverImageUrl(request.getCoverImageUrl());
        entity.setIsDeleted(false);
        modelRepository.save(entity);
        return toModelDto(entity);
    }

    @Transactional
    public ModelDto updateModel(Integer id, UpdateModelRequest request) {
        ModelEntity entity = modelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Model not found: " + id));

        if (request.getName() != null) entity.setName(request.getName());
        if (request.getFullName() != null) entity.setFullName(request.getFullName());
        if (request.getDescription() != null) entity.setDescription(request.getDescription());
        if (request.getVersion() != null) entity.setVersion(request.getVersion());
        if (request.getCoverImageUrl() != null) entity.setCoverImageUrl(request.getCoverImageUrl());

        modelRepository.save(entity);
        return toModelDto(entity);
    }

    @Transactional
    public void deleteModel(Integer id) {
        ModelEntity entity = modelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Model not found: " + id));
        entity.setIsDeleted(true);
        modelRepository.save(entity);
    }

    // ========== Model File CRUD ==========

    /**
     * 获取模式的所有顶层文件（不包含嵌套子文件），扁平列表
     */
    public List<ModelFileDto> getModelFiles(Integer modelId) {
        return modelFileRepository.findByModelIdAndParentIdIsNullOrderByFileTypeAscSortOrderAsc(modelId).stream()
                .map(this::toModelFileDto)
                .collect(Collectors.toList());
    }

    /**
     * 获取指定目录下的子文件/子目录
     */
    public List<ModelFileDto> getModelFilesByParent(Integer modelId, Integer parentId) {
        return modelFileRepository.findByModelIdAndParentIdOrderByFileTypeAscSortOrderAsc(modelId, parentId).stream()
                .map(this::toModelFileDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ModelFileDto addModelFile(Integer modelId, CreateModelFileRequest request) {
        ModelFileEntity entity = new ModelFileEntity();
        entity.setModelId(modelId);
        entity.setFileName(request.getFileName());
        entity.setFileType(request.getFileType());
        entity.setFileUrl(request.getFileUrl() != null ? request.getFileUrl() : "");
        entity.setDescription(request.getDescription());
        entity.setAccessLevel(request.getAccessLevel() != null ? request.getAccessLevel() : "PUBLIC");
        entity.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        entity.setParentId(request.getParentId());
        entity.setIsDirectory(request.getIsDirectory() != null ? request.getIsDirectory() : false);
        modelFileRepository.save(entity);
        return toModelFileDto(entity);
    }

    @Transactional
    public ModelFileDto updateModelFile(Integer fileId, UpdateModelFileRequest request) {
        ModelFileEntity entity = modelFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("Model file not found: " + fileId));

        if (request.getFileName() != null) entity.setFileName(request.getFileName());
        if (request.getFileType() != null) entity.setFileType(request.getFileType());
        if (request.getFileUrl() != null) entity.setFileUrl(request.getFileUrl());
        if (request.getDescription() != null) entity.setDescription(request.getDescription());
        if (request.getAccessLevel() != null) entity.setAccessLevel(request.getAccessLevel());
        if (request.getSortOrder() != null) entity.setSortOrder(request.getSortOrder());
        if (request.getParentId() != null) entity.setParentId(request.getParentId());
        if (request.getIsDirectory() != null) entity.setIsDirectory(request.getIsDirectory());

        modelFileRepository.save(entity);
        return toModelFileDto(entity);
    }

    @Transactional
    public void deleteModelFile(Integer fileId) {
        modelFileRepository.deleteById(fileId);
    }

    // ========== File Download ==========

    public ModelFileDto getModelFile(Integer fileId) {
        ModelFileEntity entity = modelFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("Model file not found: " + fileId));
        return toModelFileDto(entity);
    }

    public Resource getModelFileAsResource(Integer fileId) throws MalformedURLException {
        ModelFileEntity entity = modelFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("Model file not found: " + fileId));

        String relativePath = "data/model/" + entity.getFileUrl();
        log.info("Download request: fileId={}, fileName={}, fileUrl={}, relativePath={}",
                fileId, entity.getFileName(), entity.getFileUrl(), relativePath);
        Resource resource = fileDownloadUtil.getFileAsResource(relativePath);
        if (resource == null || !resource.exists()) {
            log.warn("File not found on disk: fileId={}, resolved basePath={}, relativePath={}",
                    fileId, fileDownloadUtil.getBasePath(), relativePath);
        }
        return resource;
    }

    // ========== Helper Methods ==========

    private ModelDto toModelDto(ModelEntity entity) {
        ModelDto dto = new ModelDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setFullName(entity.getFullName());
        dto.setDescription(entity.getDescription());
        dto.setVersion(entity.getVersion());
        dto.setCoverImageUrl(entity.getCoverImageUrl());
        dto.setCreateTime(entity.getCreateTime());
        dto.setUpdateTime(entity.getUpdateTime());

        // 构建文件树：仅对 DATA 类型做树形聚合，DOCUMENT 和 SOURCE_CODE 保持扁平
        List<ModelFileEntity> allFiles = modelFileRepository
                .findByModelIdOrderByFileTypeAscSortOrderAsc(entity.getId());

        List<ModelFileEntity> flatFiles = allFiles.stream()
                .filter(f -> !"DATA".equals(f.getFileType()))
                .collect(Collectors.toList());
        List<ModelFileEntity> dataFiles = allFiles.stream()
                .filter(f -> "DATA".equals(f.getFileType()))
                .collect(Collectors.toList());

        List<ModelFileDto> fileDtos = new ArrayList<>();

        // 扁平类型直接映射
        for (ModelFileEntity f : flatFiles) {
            fileDtos.add(toModelFileDto(f));
        }

        // DATA 类型构建树
        fileDtos.addAll(buildFileTree(dataFiles));

        dto.setFiles(fileDtos);
        return dto;
    }

    /**
     * 将文件实体列表构建为树形结构。
     * 顶层是 parentId == null 的条目；目录节点的 children 递归填充。
     */
    private List<ModelFileDto> buildFileTree(List<ModelFileEntity> allEntities) {
        Map<Integer, List<ModelFileEntity>> childrenMap = allEntities.stream()
                .filter(f -> f.getParentId() != null)
                .collect(Collectors.groupingBy(ModelFileEntity::getParentId));

        List<ModelFileEntity> roots = allEntities.stream()
                .filter(f -> f.getParentId() == null)
                .collect(Collectors.toList());

        List<ModelFileDto> tree = new ArrayList<>();
        for (ModelFileEntity root : roots) {
            tree.add(buildTreeNode(root, childrenMap));
        }

        // 处理孤儿节点（parentId 不为 null 但实际已被删除的父节点）
        return tree;
    }

    private ModelFileDto buildTreeNode(ModelFileEntity entity,
                                        Map<Integer, List<ModelFileEntity>> childrenMap) {
        ModelFileDto dto = toModelFileDto(entity);
        List<ModelFileEntity> children = childrenMap.get(entity.getId());
        if (children != null) {
            List<ModelFileDto> childDtos = new ArrayList<>();
            for (ModelFileEntity child : children) {
                childDtos.add(buildTreeNode(child, childrenMap));
            }
            childDtos.sort((a, b) -> Integer.compare(
                    a.getSortOrder() != null ? a.getSortOrder() : 0,
                    b.getSortOrder() != null ? b.getSortOrder() : 0));
            dto.setChildren(childDtos);
        }
        return dto;
    }

    private ModelFileDto toModelFileDto(ModelFileEntity entity) {
        ModelFileDto dto = new ModelFileDto();
        dto.setId(entity.getId());
        dto.setFileName(entity.getFileName());
        dto.setFileType(entity.getFileType());
        dto.setFileUrl(entity.getFileUrl());
        dto.setDescription(entity.getDescription());
        dto.setAccessLevel(entity.getAccessLevel());
        dto.setSortOrder(entity.getSortOrder());
        dto.setParentId(entity.getParentId());
        dto.setIsDirectory(entity.getIsDirectory());
        return dto;
    }
}
