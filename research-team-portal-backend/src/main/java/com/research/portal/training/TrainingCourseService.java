package com.research.portal.training;

import com.research.portal.training.dto.TrainingCourseDetailDto;
import com.research.portal.training.dto.TrainingCourseDto;
import com.research.portal.training.dto.TrainingCourseRequest;
import com.research.portal.training.dto.TrainingCourseScheduleDto;
import com.research.portal.training.dto.TrainingCourseScheduleRequest;
import com.research.portal.training.dto.TrainingMaterialDto;
import com.research.portal.training.entity.TrainingCourseDetailEntity;
import com.research.portal.training.entity.TrainingCourseEntity;
import com.research.portal.training.entity.TrainingMaterialEntity;
import com.research.portal.training.repo.TrainingCourseDetailRepository;
import com.research.portal.training.repo.TrainingCourseRepository;
import com.research.portal.training.repo.TrainingMaterialRepository;
import com.research.portal.training.repo.TrainingAssignmentSubmissionRepository;
import com.research.portal.training.repo.TrainingRegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TrainingCourseService {

    private final TrainingCourseRepository courseRepository;
    private final TrainingCourseDetailRepository detailRepository;
    private final TrainingMaterialRepository materialRepository;
    private final TrainingRegistrationRepository registrationRepository;
    private final TrainingAssignmentSubmissionRepository submissionRepository;

    public TrainingCourseService(TrainingCourseRepository courseRepository,
                                 TrainingCourseDetailRepository detailRepository,
                                 TrainingMaterialRepository materialRepository,
                                 TrainingRegistrationRepository registrationRepository,
                                 TrainingAssignmentSubmissionRepository submissionRepository) {
        this.courseRepository = courseRepository;
        this.detailRepository = detailRepository;
        this.materialRepository = materialRepository;
        this.registrationRepository = registrationRepository;
        this.submissionRepository = submissionRepository;
    }

    public List<TrainingCourseDto> listCourses() {
        return courseRepository.findAllByOrderByStartDateDescIdDesc().stream()
                .map(course -> toCourseDto(course, true))
                .toList();
    }

    public TrainingCourseDetailDto getCourse(Long id) {
        TrainingCourseEntity course = getCourseEntity(id);
        TrainingCourseDetailDto dto = new TrainingCourseDetailDto();
        copyCourseFields(course, dto, true);
        dto.setDeliveryFormat(course.getDeliveryFormat());
        dto.setTargetAudience(course.getTargetAudience());
        dto.setMainContent(course.getMainContent());
        dto.setLearningTasks(course.getLearningTasks());
        dto.setFeeDescription(course.getFeeDescription());
        dto.setAdmissionNotice(course.getAdmissionNotice());
        dto.setSchedules(detailRepository.findByCourseIdOrderByStartTimeAscIdAsc(id).stream()
                .map(detail -> toScheduleDto(detail, course))
                .toList());
        return dto;
    }

    public TrainingCourseDetailDto getCourseWithMaterials(Long id) {
        TrainingCourseEntity course = getCourseEntity(id);
        TrainingCourseDetailDto dto = getCourse(id);
        dto.setMaterials(materialRepository.findByCourseIdOrderByUploadTimeDescIdDesc(id).stream()
                .map(material -> toMaterialDto(material, course))
                .toList());
        return dto;
    }

    @Transactional
    public TrainingCourseDetailDto createCourse(TrainingCourseRequest request) {
        TrainingCourseEntity course = new TrainingCourseEntity();
        applyCourseRequest(course, request);
        courseRepository.save(course);
        return getCourseWithMaterials(course.getId());
    }

    @Transactional
    public TrainingCourseDetailDto updateCourse(Long id, TrainingCourseRequest request) {
        TrainingCourseEntity course = getCourseEntity(id);
        applyCourseRequest(course, request);
        courseRepository.save(course);
        return getCourseWithMaterials(id);
    }

    @Transactional
    public void deleteCourse(Long id) {
        TrainingCourseEntity course = getCourseEntity(id);
        if (registrationRepository.countByCourseId(id) > 0) {
            throw new IllegalArgumentException("Cannot delete a course with registration records.");
        }
        if (submissionRepository.countByCourseId(id) > 0) {
            throw new IllegalArgumentException("Cannot delete a course with assignment submissions.");
        }
        // 级联删除课程资料
        materialRepository.deleteByCourseId(id);
        // 删除课程日程
        detailRepository.deleteByCourseId(id);
        courseRepository.delete(course);
    }

    @Transactional
    public TrainingCourseScheduleDto createSchedule(Long courseId, TrainingCourseScheduleRequest request) {
        TrainingCourseEntity course = getCourseEntity(courseId);
        TrainingCourseDetailEntity detail = new TrainingCourseDetailEntity();
        detail.setCourseId(courseId);
        applyScheduleRequest(detail, request);
        detailRepository.save(detail);
        return toScheduleDto(detail, course);
    }

    @Transactional
    public TrainingCourseScheduleDto updateSchedule(Long courseId, Long scheduleId, TrainingCourseScheduleRequest request) {
        TrainingCourseEntity course = getCourseEntity(courseId);
        TrainingCourseDetailEntity detail = getScheduleEntity(courseId, scheduleId);
        applyScheduleRequest(detail, request);
        detailRepository.save(detail);
        return toScheduleDto(detail, course);
    }

    @Transactional
    public void deleteSchedule(Long courseId, Long scheduleId) {
        TrainingCourseDetailEntity detail = getScheduleEntity(courseId, scheduleId);
        detailRepository.delete(detail);
    }

    private TrainingCourseEntity getCourseEntity(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Training course not found: " + id));
    }

    private TrainingCourseDetailEntity getScheduleEntity(Long courseId, Long scheduleId) {
        TrainingCourseDetailEntity detail = detailRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Training course schedule not found: " + scheduleId));
        if (detail.getCourseId() == null || !detail.getCourseId().equals(courseId)) {
            throw new IllegalArgumentException("Schedule does not belong to course: " + courseId);
        }
        return detail;
    }

    private void applyCourseRequest(TrainingCourseEntity course, TrainingCourseRequest request) {
        course.setName(requireText(request.getName(), "name"));
        course.setDescription(clean(request.getDescription()));
        course.setDeliveryFormat(clean(request.getDeliveryFormat()));
        course.setTargetAudience(clean(request.getTargetAudience()));
        course.setMainContent(clean(request.getMainContent()));
        course.setLearningTasks(clean(request.getLearningTasks()));
        course.setFeeDescription(clean(request.getFeeDescription()));
        course.setAdmissionNotice(clean(request.getAdmissionNotice()));
        
        // 验证课程时间逻辑
        validateCourseTimes(request.getStartDate(), request.getEndDate(), 
                           request.getRegisterStartDate(), request.getRegisterEndDate());
        
        course.setStartDate(request.getStartDate());
        course.setEndDate(request.getEndDate());
        course.setRegisterStartDate(request.getRegisterStartDate());
        course.setRegisterEndDate(request.getRegisterEndDate());
        course.setLocation(clean(request.getLocation()));
        course.setOnline(Boolean.TRUE.equals(request.getOnline()) ? "1" : "0");
        course.setNumberLimit(request.getNumberLimit());
        course.setTeachers(clean(request.getTeachers()));
    }

    private void applyScheduleRequest(TrainingCourseDetailEntity detail, TrainingCourseScheduleRequest request) {
        detail.setTitle(requireText(request.getTitle(), "title"));
        detail.setTeachers(clean(request.getTeachers()));
        detail.setLocation(clean(request.getLocation()));
        
        // 验证日程时间逻辑
        validateScheduleTimes(request.getStartTime(), request.getEndTime());
        
        detail.setStartTime(request.getStartTime());
        detail.setEndTime(request.getEndTime());
    }

    private TrainingCourseDto toCourseDto(TrainingCourseEntity course, boolean includeCounts) {
        TrainingCourseDto dto = new TrainingCourseDto();
        copyCourseFields(course, dto, includeCounts);
        return dto;
    }

    private void copyCourseFields(TrainingCourseEntity course, TrainingCourseDto dto, boolean includeCounts) {
        dto.setId(course.getId());
        dto.setName(course.getName());
        dto.setDescription(course.getDescription());
        dto.setStartDate(course.getStartDate());
        dto.setEndDate(course.getEndDate());
        dto.setRegisterStartDate(course.getRegisterStartDate());
        dto.setRegisterEndDate(course.getRegisterEndDate());
        dto.setLocation(course.getLocation());
        dto.setOnline("1".equals(course.getOnline()));
        dto.setNumberLimit(course.getNumberLimit());
        dto.setTeachers(course.getTeachers());
        if (includeCounts && course.getId() != null) {
            dto.setScheduleCount(detailRepository.countByCourseId(course.getId()));
            dto.setMaterialCount(materialRepository.countByCourseId(course.getId()));
        }
    }

    private TrainingCourseScheduleDto toScheduleDto(TrainingCourseDetailEntity detail, TrainingCourseEntity course) {
        TrainingCourseScheduleDto dto = new TrainingCourseScheduleDto();
        dto.setId(detail.getId());
        dto.setTitle(detail.getTitle());
        dto.setTeachers(hasText(detail.getTeachers()) ? detail.getTeachers() : course.getTeachers());
        dto.setLocation(hasText(detail.getLocation()) ? detail.getLocation() : course.getLocation());
        dto.setStartTime(detail.getStartTime());
        dto.setEndTime(detail.getEndTime());
        return dto;
    }

    private TrainingMaterialDto toMaterialDto(TrainingMaterialEntity material, TrainingCourseEntity course) {
        TrainingMaterialDto dto = new TrainingMaterialDto();
        dto.setId(material.getId());
        dto.setCourseId(material.getCourseId());
        dto.setCourseName(course == null ? null : course.getName());
        dto.setPath(material.getFilePath());
        dto.setName(hasText(material.getOriginalFilename()) ? material.getOriginalFilename() : extractFileName(material.getFilePath()));
        dto.setFormat(extractFormat(material.getFilePath()));
        dto.setDownloadUrl("/training/courses/" + material.getCourseId() + "/workspace/materials/" + material.getId() + "/download");
        dto.setUploadTime(material.getUploadTime());
        dto.setFileSize(material.getFileSize());
        return dto;
    }

    private String extractFileName(String path) {
        if (!hasText(path)) {
            return "training-material";
        }
        String cleanPath = path.replace("\\", "/");
        int slashIndex = cleanPath.lastIndexOf('/');
        return slashIndex >= 0 ? cleanPath.substring(slashIndex + 1) : cleanPath;
    }

    private String extractFormat(String path) {
        String fileName = extractFileName(path);
        int dotIndex = fileName.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == fileName.length() - 1) {
            return "FILE";
        }
        return fileName.substring(dotIndex + 1).toUpperCase();
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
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
    
    /**
     * 验证课程时间的合理性
     * 规则：
     * 1. 课程开始时间 < 课程结束时间
     * 2. 报名开始时间 < 课程开始时间
     * 3. 报名结束时间 < 课程结束时间
     */
    private void validateCourseTimes(java.time.LocalDateTime startDate, java.time.LocalDateTime endDate, 
                                     java.time.LocalDateTime registerStartDate, java.time.LocalDateTime registerEndDate) {
        // 验证课程开始时间 < 课程结束时间
        if (startDate != null && endDate != null) {
            if (!startDate.isBefore(endDate)) {
                throw new IllegalArgumentException("课程开始时间必须早于课程结束时间");
            }
        }
        
        // 验证报名开始时间 < 课程开始时间
        if (registerStartDate != null && startDate != null) {
            if (!registerStartDate.isBefore(startDate)) {
                throw new IllegalArgumentException("报名开始时间必须早于课程开始时间");
            }
        }
        
        // 验证报名结束时间 < 课程结束时间
        if (registerEndDate != null && endDate != null) {
            if (!registerEndDate.isBefore(endDate)) {
                throw new IllegalArgumentException("报名结束时间必须早于课程结束时间");
            }
        }
    }
    
    /**
     * 验证课程日程时间的合理性
     * 规则：日程开始时间 < 日程结束时间
     */
    private void validateScheduleTimes(java.time.LocalDateTime startTime, java.time.LocalDateTime endTime) {
        if (startTime != null && endTime != null) {
            if (!startTime.isBefore(endTime)) {
                throw new IllegalArgumentException("日程开始时间必须早于日程结束时间");
            }
        }
    }
}
