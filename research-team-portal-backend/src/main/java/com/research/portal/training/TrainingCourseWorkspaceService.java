package com.research.portal.training;

import com.research.portal.common.FileDownloadUtil;
import com.research.portal.training.dto.*;
import com.research.portal.training.entity.TrainingAssignmentSubmissionEntity;
import com.research.portal.training.entity.TrainingCourseEntity;
import com.research.portal.training.entity.TrainingMaterialEntity;
import com.research.portal.training.entity.TrainingRegistrationEntity;
import com.research.portal.training.repo.*;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class TrainingCourseWorkspaceService {
    private static final String REVIEW_APPROVED = "2";

    private final TrainingCourseService courseService;
    private final TrainingCourseRepository courseRepository;
    private final TrainingRegistrationRepository registrationRepository;
    private final TrainingMaterialRepository materialRepository;
    private final TrainingAssignmentSubmissionRepository submissionRepository;
    private final TrainingPrivateFileStorage privateFileStorage;
    private final FileDownloadUtil fileDownloadUtil;

    public TrainingCourseWorkspaceService(
            TrainingCourseService courseService,
            TrainingCourseRepository courseRepository,
            TrainingRegistrationRepository registrationRepository,
            TrainingMaterialRepository materialRepository,
            TrainingAssignmentSubmissionRepository submissionRepository,
            TrainingPrivateFileStorage privateFileStorage,
            FileDownloadUtil fileDownloadUtil
    ) {
        this.courseService = courseService;
        this.courseRepository = courseRepository;
        this.registrationRepository = registrationRepository;
        this.materialRepository = materialRepository;
        this.submissionRepository = submissionRepository;
        this.privateFileStorage = privateFileStorage;
        this.fileDownloadUtil = fileDownloadUtil;
    }

    public TrainingCourseWorkspaceDto getWorkspace(Long courseId, Long userId) {
        TrainingRegistrationEntity registration = requireApprovedRegistration(courseId, userId);
        TrainingCourseWorkspaceDto dto = new TrainingCourseWorkspaceDto();
        dto.setCourse(courseService.getCourseWithMaterials(courseId));
        String courseName = dto.getCourse().getName();
        dto.setRegistration(toStatusDto(registration, courseName));
        dto.setSubmissions(submissionRepository
                .findByCourseIdAndUserIdOrderBySubmittedAtDescIdDesc(courseId, userId)
                .stream()
                .map(item -> toSubmissionDto(item, courseName))
                .toList());
        return dto;
    }

    @Transactional(rollbackFor = IOException.class)
    public TrainingAssignmentSubmissionDto submitAssignment(
            Long courseId,
            Long userId,
            String assignmentName,
            MultipartFile file
    ) throws IOException {
        TrainingRegistrationEntity registration = requireApprovedRegistration(courseId, userId);
        String cleanName = requireText(assignmentName, "assignmentName");
        TrainingPrivateFileStorage.StoredFile stored = privateFileStorage.store(file, "assignments", courseId, userId);
        try {
            TrainingAssignmentSubmissionEntity entity = new TrainingAssignmentSubmissionEntity();
            entity.setCourseId(courseId);
            entity.setRegistrationId(registration.getId());
            entity.setUserId(userId);
            entity.setStudentName(requireText(registration.getName(), "studentName"));
            entity.setStudentEmail(clean(registration.getEmail()));
            entity.setAssignmentName(cleanName);
            entity.setOriginalFilename(stored.originalFilename());
            entity.setStoredPath(stored.path());
            entity.setContentType(stored.contentType());
            entity.setFileSize(stored.size());
            entity.setSubmittedAt(LocalDateTime.now());
            entity.setUpdatedAt(LocalDateTime.now());
            submissionRepository.saveAndFlush(entity);
            return toSubmissionDto(entity, courseRepository.findById(courseId).map(TrainingCourseEntity::getName).orElse(null));
        } catch (RuntimeException ex) {
            privateFileStorage.delete(stored.path());
            throw ex;
        }
    }

    @Transactional(rollbackFor = IOException.class)
    public void deleteMySubmission(Long courseId, Long submissionId, Long userId) throws IOException {
        requireApprovedRegistration(courseId, userId);
        TrainingAssignmentSubmissionEntity entity = getSubmission(submissionId);
        if (!courseId.equals(entity.getCourseId()) || !userId.equals(entity.getUserId())) {
            throw new IllegalArgumentException("Submission does not belong to current user and course.");
        }
        submissionRepository.delete(entity);
        submissionRepository.flush();
        privateFileStorage.delete(entity.getStoredPath());
    }

    public TrainingFileDownload downloadMySubmission(Long courseId, Long submissionId, Long userId) throws MalformedURLException {
        requireApprovedRegistration(courseId, userId);
        TrainingAssignmentSubmissionEntity entity = getSubmission(submissionId);
        if (!courseId.equals(entity.getCourseId()) || !userId.equals(entity.getUserId())) {
            throw new IllegalArgumentException("Submission does not belong to current user and course.");
        }
        return submissionDownload(entity);
    }

    public TrainingFileDownload downloadCourseMaterial(Long courseId, Long materialId, Long userId) throws MalformedURLException {
        requireApprovedRegistration(courseId, userId);
        TrainingMaterialEntity material = getCourseMaterial(courseId, materialId);
        return materialDownload(material);
    }

    public List<TrainingAssignmentSubmissionDto> listAdminSubmissions(Long courseId) {
        List<TrainingAssignmentSubmissionEntity> submissions = courseId == null
                ? submissionRepository.findAllByOrderBySubmittedAtDescIdDesc()
                : submissionRepository.findByCourseIdOrderBySubmittedAtDescIdDesc(courseId);
        Map<Long, String> names = courseRepository.namesById(submissions.stream()
                .map(TrainingAssignmentSubmissionEntity::getCourseId).collect(Collectors.toSet()));
        return submissions.stream().map(item -> toSubmissionDto(item, names.get(item.getCourseId()))).toList();
    }

    public TrainingFileDownload downloadAdminSubmission(Long submissionId) throws MalformedURLException {
        return submissionDownload(getSubmission(submissionId));
    }

    @Transactional(rollbackFor = IOException.class)
    public void deleteAdminSubmission(Long submissionId) throws IOException {
        TrainingAssignmentSubmissionEntity entity = getSubmission(submissionId);
        submissionRepository.delete(entity);
        submissionRepository.flush();
        privateFileStorage.delete(entity.getStoredPath());
    }

    @Transactional(rollbackFor = IOException.class)
    public TrainingMaterialDto uploadMaterial(Long courseId, Long adminUserId, MultipartFile file) throws IOException {
        TrainingCourseEntity course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Training course not found: " + courseId));
        TrainingPrivateFileStorage.StoredFile stored = privateFileStorage.store(file, "materials", courseId, null);
        try {
            TrainingMaterialEntity material = new TrainingMaterialEntity();
            material.setCourseId(courseId);
            material.setUploaderId(adminUserId);
            material.setFilePath(stored.path());
            material.setOriginalFilename(stored.originalFilename());
            material.setContentType(stored.contentType());
            material.setFileSize(stored.size());
            material.setUploadTime(LocalDateTime.now());
            materialRepository.saveAndFlush(material);
            return toMaterialDto(material, course);
        } catch (RuntimeException ex) {
            privateFileStorage.delete(stored.path());
            throw ex;
        }
    }

    @Transactional(rollbackFor = IOException.class)
    public void deleteMaterial(Long courseId, Long materialId) throws IOException {
        TrainingMaterialEntity material = getCourseMaterial(courseId, materialId);
        materialRepository.delete(material);
        materialRepository.flush();
        privateFileStorage.delete(material.getFilePath());
    }

    public TrainingFileDownload downloadAdminMaterial(Long materialId) throws MalformedURLException {
        TrainingMaterialEntity material = materialRepository.findById(materialId)
                .orElseThrow(() -> new RuntimeException("Training material not found: " + materialId));
        return materialDownload(material);
    }

    public List<TrainingMaterialDto> listPublicMaterials() {
        List<TrainingMaterialEntity> materials = materialRepository.findAllByOrderByUploadTimeDescIdDesc();
        Map<Long, String> courseNames = courseRepository.namesById(materials.stream()
                .map(TrainingMaterialEntity::getCourseId).collect(Collectors.toSet()));
        return materials.stream().map(material -> {
            TrainingMaterialDto dto = toMaterialDto(material, null);
            dto.setCourseName(courseNames.get(material.getCourseId()));
            dto.setPath(null);
            dto.setDownloadUrl("/training/materials/" + material.getId() + "/download");
            dto.setFileSize(materialSize(material));
            return dto;
        }).toList();
    }

    public TrainingFileDownload downloadPublicMaterial(Long materialId) throws MalformedURLException {
        TrainingMaterialEntity material = materialRepository.findById(materialId)
                .orElseThrow(() -> new IllegalArgumentException("Training material not found: " + materialId));
        return materialDownload(material);
    }

    private TrainingRegistrationEntity requireApprovedRegistration(Long courseId, Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("Login required.");
        }
        TrainingRegistrationEntity registration = registrationRepository
                .findFirstByCourseIdAndUserIdOrderByIdDesc(courseId, userId)
                .orElseThrow(() -> new AccessDeniedException("You have not registered for this course."));
        if (!REVIEW_APPROVED.equals(registration.getReviewStatus())) {
            throw new AccessDeniedException("Course management is available after registration approval.");
        }
        return registration;
    }

    private TrainingAssignmentSubmissionEntity getSubmission(Long id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Training assignment submission not found: " + id));
    }

    private TrainingMaterialEntity getCourseMaterial(Long courseId, Long materialId) {
        TrainingMaterialEntity material = materialRepository.findById(materialId)
                .orElseThrow(() -> new RuntimeException("Training material not found: " + materialId));
        if (!courseId.equals(material.getCourseId())) {
            throw new IllegalArgumentException("Material does not belong to course: " + courseId);
        }
        return material;
    }

    private TrainingFileDownload submissionDownload(TrainingAssignmentSubmissionEntity entity) throws MalformedURLException {
        Resource resource = privateFileStorage.getResource(entity.getStoredPath());
        return new TrainingFileDownload(
                resource,
                entity.getOriginalFilename(),
                StringUtils.hasText(entity.getContentType()) ? entity.getContentType() : "application/octet-stream",
                entity.getFileSize() == null ? 0 : entity.getFileSize()
        );
    }

    private TrainingFileDownload materialDownload(TrainingMaterialEntity material) throws MalformedURLException {
        Resource resource = privateFileStorage.isPrivatePath(material.getFilePath())
                ? privateFileStorage.getResource(material.getFilePath())
                : fileDownloadUtil.getFileAsResource(material.getFilePath());
        String filename = StringUtils.hasText(material.getOriginalFilename())
                ? material.getOriginalFilename()
                : extractFileName(material.getFilePath());
        String contentType = StringUtils.hasText(material.getContentType())
                ? material.getContentType()
                : fileDownloadUtil.getContentType(filename);
        return new TrainingFileDownload(resource, filename, contentType, materialSize(material));
    }

    private long materialSize(TrainingMaterialEntity material) {
        if (material.getFileSize() != null && material.getFileSize() > 0) {
            return material.getFileSize();
        }
        try {
            Resource resource = privateFileStorage.isPrivatePath(material.getFilePath())
                    ? privateFileStorage.getResource(material.getFilePath())
                    : fileDownloadUtil.getFileAsResource(material.getFilePath());
            return resource != null && resource.exists() ? resource.contentLength() : 0L;
        } catch (IOException ex) {
            return 0L;
        }
    }

    private TrainingAssignmentSubmissionDto toSubmissionDto(TrainingAssignmentSubmissionEntity entity, String courseName) {
        TrainingAssignmentSubmissionDto dto = new TrainingAssignmentSubmissionDto();
        dto.setId(entity.getId());
        dto.setCourseId(entity.getCourseId());
        dto.setCourseName(courseName);
        dto.setRegistrationId(entity.getRegistrationId());
        dto.setUserId(entity.getUserId());
        dto.setStudentName(entity.getStudentName());
        dto.setStudentEmail(entity.getStudentEmail());
        dto.setAssignmentName(entity.getAssignmentName());
        dto.setOriginalFilename(entity.getOriginalFilename());
        dto.setFileType(extractExtension(entity.getOriginalFilename()));
        dto.setFileSize(entity.getFileSize());
        dto.setSubmittedAt(entity.getSubmittedAt());
        dto.setDownloadUrl("/training/courses/" + entity.getCourseId() + "/workspace/submissions/" + entity.getId() + "/download");
        return dto;
    }

    private TrainingMaterialDto toMaterialDto(TrainingMaterialEntity material, TrainingCourseEntity course) {
        TrainingMaterialDto dto = new TrainingMaterialDto();
        dto.setId(material.getId());
        dto.setCourseId(material.getCourseId());
        dto.setCourseName(course == null ? null : course.getName());
        dto.setPath(material.getFilePath());
        dto.setName(StringUtils.hasText(material.getOriginalFilename()) ? material.getOriginalFilename() : extractFileName(material.getFilePath()));
        dto.setFormat(extractExtension(dto.getName()));
        dto.setDownloadUrl("/training/courses/" + material.getCourseId() + "/workspace/materials/" + material.getId() + "/download");
        dto.setUploadTime(material.getUploadTime());
        dto.setFileSize(material.getFileSize());
        return dto;
    }

    private TrainingRegistrationStatusDto toStatusDto(TrainingRegistrationEntity entity, String courseName) {
        TrainingRegistrationStatusDto dto = new TrainingRegistrationStatusDto();
        dto.setId(entity.getId());
        dto.setCourseId(entity.getCourseId());
        dto.setCourseName(courseName);
        dto.setName(entity.getName());
        dto.setReviewStatus(entity.getReviewStatus());
        dto.setReviewMark(entity.getReviewMark());
        return dto;
    }

    private String extractFileName(String path) {
        if (!StringUtils.hasText(path)) return "training-file";
        String cleanPath = path.replace("\\", "/");
        int slashIndex = cleanPath.lastIndexOf('/');
        return slashIndex >= 0 ? cleanPath.substring(slashIndex + 1) : cleanPath;
    }

    private String extractExtension(String filename) {
        if (!StringUtils.hasText(filename)) return "FILE";
        int dotIndex = filename.lastIndexOf('.');
        return dotIndex >= 0 && dotIndex < filename.length() - 1
                ? filename.substring(dotIndex + 1).toUpperCase(Locale.ROOT)
                : "FILE";
    }

    private String requireText(String value, String fieldName) {
        String text = clean(value);
        if (text == null) throw new IllegalArgumentException("Missing required field: " + fieldName);
        return text;
    }

    private String clean(String value) {
        if (value == null) return null;
        String text = value.trim();
        return text.isEmpty() ? null : text;
    }
}
