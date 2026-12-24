package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingCourseDetailDto;
import com.research.portal.training.dto.TrainingCourseDto;
import com.research.portal.training.dto.TrainingCourseRequest;
import com.research.portal.training.dto.TrainingCourseScheduleDto;
import com.research.portal.training.dto.TrainingCourseScheduleRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/training/courses")
public class AdminTrainingCourseController {

    private final TrainingCourseService service;

    public AdminTrainingCourseController(TrainingCourseService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<TrainingCourseDto>> list() {
        return ApiResponse.ok(service.listCourses());
    }

    @GetMapping("/{id}")
    public ApiResponse<TrainingCourseDetailDto> get(@PathVariable Long id) {
        return ApiResponse.ok(service.getCourseWithMaterials(id));
    }

    @PostMapping
    public ApiResponse<TrainingCourseDetailDto> create(@Valid @RequestBody TrainingCourseRequest request) {
        return ApiResponse.ok(service.createCourse(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<TrainingCourseDetailDto> update(
            @PathVariable Long id,
            @Valid @RequestBody TrainingCourseRequest request
    ) {
        return ApiResponse.ok(service.updateCourse(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.deleteCourse(id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/{courseId}/schedules")
    public ApiResponse<TrainingCourseScheduleDto> createSchedule(
            @PathVariable Long courseId,
            @Valid @RequestBody TrainingCourseScheduleRequest request
    ) {
        return ApiResponse.ok(service.createSchedule(courseId, request));
    }

    @PutMapping("/{courseId}/schedules/{scheduleId}")
    public ApiResponse<TrainingCourseScheduleDto> updateSchedule(
            @PathVariable Long courseId,
            @PathVariable Long scheduleId,
            @Valid @RequestBody TrainingCourseScheduleRequest request
    ) {
        return ApiResponse.ok(service.updateSchedule(courseId, scheduleId, request));
    }

    @DeleteMapping("/{courseId}/schedules/{scheduleId}")
    public ApiResponse<Void> deleteSchedule(
            @PathVariable Long courseId,
            @PathVariable Long scheduleId
    ) {
        service.deleteSchedule(courseId, scheduleId);
        return ApiResponse.ok(null);
    }
}
