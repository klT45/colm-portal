package com.research.portal.training;

import com.research.portal.mail.SiteMailService;
import com.research.portal.training.dto.CreateTrainingRegistrationRequest;
import com.research.portal.training.dto.TrainingRegistrationDto;
import com.research.portal.training.dto.TrainingRegistrationStatusDto;
import com.research.portal.training.dto.UpdateTrainingRegistrationReviewRequest;
import com.research.portal.training.entity.TrainingCourseEntity;
import com.research.portal.training.entity.TrainingRegistrationEntity;
import com.research.portal.training.repo.TrainingCourseRepository;
import com.research.portal.training.repo.TrainingRegistrationRepository;
import com.research.portal.training.repo.TrainingAssignmentSubmissionRepository;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.repo.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TrainingRegistrationService {

    private static final String REVIEW_PENDING = "0";

    private final TrainingRegistrationRepository repository;
    private final TrainingCourseRepository courseRepository;
    private final UserRepository userRepository;
    private final TrainingAssignmentSubmissionRepository submissionRepository;
    private final SiteMailService siteMailService;

    public TrainingRegistrationService(TrainingRegistrationRepository repository,
                                       TrainingCourseRepository courseRepository,
                                       UserRepository userRepository,
                                       TrainingAssignmentSubmissionRepository submissionRepository,
                                       SiteMailService siteMailService) {
        this.repository = repository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.siteMailService = siteMailService;
    }

    @Transactional
    public TrainingRegistrationDto create(Long courseId, Long userId, CreateTrainingRegistrationRequest request) {
        TrainingCourseEntity course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Training course not found: " + courseId));
        UserEntity user = getUser(userId);

        Optional<TrainingRegistrationEntity> existing = repository
                .findFirstByCourseIdAndUserIdOrderByIdDesc(courseId, userId)
                .or(() -> repository.findFirstByCourseIdAndEmailIgnoreCaseOrderByIdDesc(courseId, user.getEmail()));
        if (existing.isPresent()) {
            TrainingRegistrationEntity existingEntity = existing.get();
            if (existingEntity.getUserId() == null) {
                existingEntity.setUserId(userId);
                repository.save(existingEntity);
            }
            throw new IllegalArgumentException("You have already registered for this course.");
        }

        validateConditionalFields(request);

        TrainingRegistrationEntity entity = new TrainingRegistrationEntity();
        entity.setUserId(userId);
        entity.setCourseId(courseId);
        entity.setName(requireText(request.getName(), "name"));
        entity.setGender(request.getGender());
        entity.setEmail(requireText(request.getEmail(), "email"));
        entity.setPhone(requireText(request.getPhone(), "phone"));
        entity.setAffiliation(requireText(request.getAffiliation(), "affiliation"));
        entity.setWorkStudyStep(request.getWorkStudyStep());
        entity.setWorkStudyStepDesc("0".equals(request.getWorkStudyStep()) ? requireText(request.getWorkStudyStepDesc(), "workStudyStepDesc") : null);
        entity.setHasGroup(toFlag(request.getHasGroup()));
        entity.setChiefResearcherNames(Boolean.TRUE.equals(request.getHasGroup()) ? requireText(request.getChiefResearcherNames(), "chiefResearcherNames") : null);
        entity.setLinuxLevel(request.getLinuxLevel());
        entity.setHasSkilledProgramLanguage(toFlag(request.getHasSkilledProgramLanguage()));
        entity.setProgramLanguages(Boolean.TRUE.equals(request.getHasSkilledProgramLanguage()) ? requireText(request.getProgramLanguages(), "programLanguages") : null);
        entity.setWhyRegister(requireText(request.getWhyRegister(), "whyRegister"));
        entity.setHasUsedModel(toFlag(request.getHasUsedModel()));
        entity.setResearchDirection(requireText(request.getResearchDirection(), "researchDirection"));
        entity.setHasColmPlan(toFlag(request.getHasColmPlan()));
        entity.setColmPlan(Boolean.TRUE.equals(request.getHasColmPlan()) ? requireText(request.getColmPlan(), "colmPlan") : null);
        entity.setResearchExperience(requireText(request.getResearchExperience(), "researchExperience"));
        entity.setReviewStatus(REVIEW_PENDING);
        entity.setReviewAt(null);
        repository.save(entity);
        return toDto(entity, course);
    }

    public List<TrainingRegistrationDto> listAdmin() {
        Map<Long, TrainingCourseEntity> courseById = courseRepository.findAll().stream()
                .collect(Collectors.toMap(TrainingCourseEntity::getId, Function.identity()));
        return repository.findAllByOrderByIdDesc().stream()
                .map(entity -> toDto(entity, courseById.get(entity.getCourseId())))
                .toList();
    }

    public List<TrainingRegistrationDto> listByCourse(Long courseId) {
        TrainingCourseEntity course = courseRepository.findById(courseId).orElse(null);
        return repository.findByCourseIdOrderByIdDesc(courseId).stream()
                .map(entity -> toDto(entity, course))
                .toList();
    }

    public byte[] exportCsv(Long courseId, String reviewStatus, String keyword) {
        List<TrainingRegistrationDto> registrations = courseId == null ? listAdmin() : listByCourse(courseId);
        String normalizedKeyword = clean(keyword);
        if (normalizedKeyword != null) {
            normalizedKeyword = normalizedKeyword.toLowerCase();
        }

        StringBuilder csv = new StringBuilder("\uFEFF");
        appendCsvRow(csv, List.of(
                "报名ID", "课程", "姓名", "性别", "邮箱", "电话", "单位",
                "工作/学习阶段", "阶段说明", "是否有课题组", "课题组负责人",
                "Linux熟悉程度", "是否擅长编程语言", "编程语言", "报名原因",
                "是否使用过模式", "研究方向", "是否有CoLM使用计划", "CoLM使用计划",
                "研究经历", "审核状态", "审核备注"
        ));

        for (TrainingRegistrationDto item : registrations) {
            String displayStatus = displayReviewStatus(item.getReviewStatus());
            if (clean(reviewStatus) != null && !reviewStatus.equals(displayStatus)) {
                continue;
            }
            if (normalizedKeyword != null && !containsKeyword(item, normalizedKeyword)) {
                continue;
            }
            appendCsvRow(csv, List.of(
                    value(item.getId()), value(item.getCourseName()), value(item.getName()), genderLabel(item.getGender()),
                    value(item.getEmail()), value(item.getPhone()), value(item.getAffiliation()),
                    workStudyStepLabel(item.getWorkStudyStep()), value(item.getWorkStudyStepDesc()), yesNo(item.getHasGroup()),
                    value(item.getChiefResearcherNames()), value(item.getLinuxLevel()), yesNo(item.getHasSkilledProgramLanguage()),
                    value(item.getProgramLanguages()), value(item.getWhyRegister()), yesNo(item.getHasUsedModel()),
                    value(item.getResearchDirection()), yesNo(item.getHasColmPlan()), value(item.getColmPlan()),
                    value(item.getResearchExperience()), reviewStatusLabel(displayStatus), value(item.getReviewMark())
            ));
        }
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    public TrainingRegistrationDto getAdmin(Long id) {
        TrainingRegistrationEntity entity = getEntity(id);
        TrainingCourseEntity course = entity.getCourseId() == null ? null : courseRepository.findById(entity.getCourseId()).orElse(null);
        return toDto(entity, course);
    }

    @Transactional
    public TrainingRegistrationStatusDto findMyStatus(Long courseId, Long userId) {
        UserEntity user = getUser(userId);
        Optional<TrainingRegistrationEntity> match = repository
                .findFirstByCourseIdAndUserIdOrderByIdDesc(courseId, userId)
                .or(() -> repository.findFirstByCourseIdAndEmailIgnoreCaseOrderByIdDesc(courseId, user.getEmail()));
        if (match.isEmpty()) {
            return null;
        }

        TrainingRegistrationEntity entity = match.get();
        if (entity.getUserId() == null) {
            entity.setUserId(userId);
            repository.save(entity);
        }
        TrainingCourseEntity course = entity.getCourseId() == null ? null : courseRepository.findById(entity.getCourseId()).orElse(null);
        return toStatusDto(entity, course);
    }

    public List<TrainingRegistrationStatusDto> listMyRegistrations(Long userId) {
        getUser(userId);
        Map<Long, TrainingCourseEntity> courseById = courseRepository.findAll().stream()
                .collect(Collectors.toMap(TrainingCourseEntity::getId, Function.identity()));
        return repository.findByUserIdOrderByIdDesc(userId).stream()
                .map(entity -> toStatusDto(entity, courseById.get(entity.getCourseId())))
                .toList();
    }

    @Transactional
    public TrainingRegistrationDto updateReview(Long id, UpdateTrainingRegistrationReviewRequest request) {
        TrainingRegistrationEntity entity = getEntity(id);
        if (request.getReviewStatus() != null) {
            entity.setReviewStatus(request.getReviewStatus());
            if (isFinalReview(request.getReviewStatus())) {
                entity.setReviewAt(java.time.Instant.now());
            } else {
                entity.setReviewAt(null);
            }
        }
        if (request.getReviewMark() != null) {
            entity.setReviewMark(clean(request.getReviewMark()));
        }
        repository.save(entity);
        TrainingCourseEntity course = entity.getCourseId() == null ? null : courseRepository.findById(entity.getCourseId()).orElse(null);
        if (isFinalReview(entity.getReviewStatus())) {
            String template = "2".equals(entity.getReviewStatus())
                    ? SiteMailService.TEMPLATE_TRAINING_APPROVED : SiteMailService.TEMPLATE_TRAINING_REJECTED;
            siteMailService.sendTemplate(entity.getUserId(), template, "TRAINING_REGISTRATION", entity.getId(),
                    reviewValues(entity, course));
        }
        return toDto(entity, course);
    }

    private static boolean isFinalReview(String status) {
        return "2".equals(status) || "-1".equals(status);
    }

    private static Map<String, String> reviewValues(TrainingRegistrationEntity registration, TrainingCourseEntity course) {
        Map<String, String> values = new LinkedHashMap<>();
        values.put("name", templateValue(registration.getName()));
        values.put("username", values.get("name"));
        values.put("courseName", course == null ? "" : templateValue(course.getName()));
        values.put("reviewMark", registration.getReviewMark() == null ? "" : registration.getReviewMark().trim());
        values.put("email", templateValue(registration.getEmail()));
        return values;
    }

    private static String templateValue(String value) {
        return value == null || value.isBlank() ? "" : value.trim();
    }

    @Transactional
    public void delete(Long id) {
        TrainingRegistrationEntity entity = getEntity(id);
        if (submissionRepository.countByRegistrationId(id) > 0) {
            throw new IllegalArgumentException("Cannot delete a registration with assignment submissions.");
        }
        repository.delete(entity);
    }

    private TrainingRegistrationEntity getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Training registration not found: " + id));
    }

    private UserEntity getUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("Login required.");
        }
        return userRepository.findByIdAndDeletedId(userId, UserEntity.NOT_DELETED)
                .orElseThrow(() -> new IllegalArgumentException("Current user not found."));
    }

    private void validateConditionalFields(CreateTrainingRegistrationRequest request) {
        if ("0".equals(request.getWorkStudyStep())) {
            requireText(request.getWorkStudyStepDesc(), "workStudyStepDesc");
        }
        if (Boolean.TRUE.equals(request.getHasGroup())) {
            requireText(request.getChiefResearcherNames(), "chiefResearcherNames");
        }
        if (Boolean.TRUE.equals(request.getHasSkilledProgramLanguage())) {
            requireText(request.getProgramLanguages(), "programLanguages");
        }
        if (Boolean.TRUE.equals(request.getHasColmPlan())) {
            requireText(request.getColmPlan(), "colmPlan");
        }
    }

    private TrainingRegistrationDto toDto(TrainingRegistrationEntity entity, TrainingCourseEntity course) {
        TrainingRegistrationDto dto = new TrainingRegistrationDto();
        dto.setId(entity.getId());
        dto.setCourseId(entity.getCourseId());
        dto.setCourseName(course == null ? null : course.getName());
        dto.setName(entity.getName());
        dto.setGender(entity.getGender());
        dto.setEmail(entity.getEmail());
        dto.setPhone(entity.getPhone());
        dto.setAffiliation(entity.getAffiliation());
        dto.setWorkStudyStep(entity.getWorkStudyStep());
        dto.setWorkStudyStepDesc(entity.getWorkStudyStepDesc());
        dto.setHasGroup(fromFlag(entity.getHasGroup()));
        dto.setChiefResearcherNames(entity.getChiefResearcherNames());
        dto.setLinuxLevel(entity.getLinuxLevel());
        dto.setHasSkilledProgramLanguage(fromFlag(entity.getHasSkilledProgramLanguage()));
        dto.setProgramLanguages(entity.getProgramLanguages());
        dto.setWhyRegister(entity.getWhyRegister());
        dto.setHasUsedModel(fromFlag(entity.getHasUsedModel()));
        dto.setResearchDirection(entity.getResearchDirection());
        dto.setHasColmPlan(fromFlag(entity.getHasColmPlan()));
        dto.setColmPlan(entity.getColmPlan());
        dto.setResearchExperience(entity.getResearchExperience());
        dto.setReviewStatus(entity.getReviewStatus());
        dto.setReviewMark(entity.getReviewMark());
        return dto;
    }

    private TrainingRegistrationStatusDto toStatusDto(TrainingRegistrationEntity entity, TrainingCourseEntity course) {
        TrainingRegistrationStatusDto dto = new TrainingRegistrationStatusDto();
        dto.setId(entity.getId());
        dto.setCourseId(entity.getCourseId());
        dto.setCourseName(course == null ? null : course.getName());
        dto.setName(entity.getName());
        dto.setReviewStatus(entity.getReviewStatus());
        dto.setReviewMark(entity.getReviewMark());
        dto.setReviewAt(entity.getReviewAt());
        return dto;
    }

    private String toFlag(Boolean value) {
        return Boolean.TRUE.equals(value) ? "1" : "0";
    }

    private Boolean fromFlag(String value) {
        return "1".equals(value);
    }

    private String requireText(String value, String fieldName) {
        String text = clean(value);
        if (text == null) {
            throw new IllegalArgumentException("Missing required field: " + fieldName);
        }
        return text;
    }

    private String clean(String value) {
        if (value == null) return null;
        String text = value.trim();
        return text.isEmpty() ? null : text;
    }

    private boolean containsKeyword(TrainingRegistrationDto item, String keyword) {
        return List.of(
                        value(item.getName()), value(item.getEmail()), value(item.getPhone()),
                        value(item.getAffiliation()), value(item.getCourseName()),
                        value(item.getResearchDirection()), value(item.getWhyRegister())
                ).stream()
                .map(String::toLowerCase)
                .anyMatch(value -> value.contains(keyword));
    }

    private void appendCsvRow(StringBuilder csv, List<String> values) {
        for (int i = 0; i < values.size(); i++) {
            if (i > 0) csv.append(',');
            csv.append(escapeCsv(values.get(i)));
        }
        csv.append("\r\n");
    }

    private String escapeCsv(String value) {
        String safeValue = value == null ? "" : value;
        if (!safeValue.isEmpty() && "=+-@".indexOf(safeValue.charAt(0)) >= 0) {
            safeValue = "'" + safeValue;
        }
        return '"' + safeValue.replace("\"", "\"\"") + '"';
    }

    private String displayReviewStatus(String status) {
        if ("2".equals(status)) return "2";
        if ("-1".equals(status)) return "-1";
        return "1";
    }

    private String reviewStatusLabel(String status) {
        return switch (status) {
            case "2" -> "通过";
            case "-1" -> "不通过";
            default -> "审核中";
        };
    }

    private String genderLabel(String gender) {
        return switch (value(gender)) {
            case "1" -> "男";
            case "2" -> "女";
            default -> value(gender);
        };
    }

    private String workStudyStepLabel(String step) {
        return switch (value(step)) {
            case "0" -> "其他";
            case "1" -> "本科生";
            case "2" -> "硕士生";
            case "3" -> "博士生";
            case "4" -> "博士后";
            case "5" -> "青年科学家";
            default -> value(step);
        };
    }

    private String yesNo(Boolean value) {
        if (value == null) return "";
        return value ? "是" : "否";
    }

    private String value(Object value) {
        return value == null ? "" : String.valueOf(value);
    }
}
