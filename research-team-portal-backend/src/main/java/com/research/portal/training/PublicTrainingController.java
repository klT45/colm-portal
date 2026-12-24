package com.research.portal.training;

import com.research.portal.common.ApiResponse;
import com.research.portal.training.dto.TrainingCourseDetailDto;
import com.research.portal.training.dto.TrainingCourseDto;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/training")
public class PublicTrainingController {

    private final TrainingCourseService service;

    public PublicTrainingController(TrainingCourseService service) {
        this.service = service;
    }

    @GetMapping("/courses")
    public ApiResponse<List<TrainingCourseDto>> listCourses() {
        return ApiResponse.ok(service.listCourses());
    }

    @GetMapping("/courses/{id}")
    public ApiResponse<TrainingCourseDetailDto> getCourse(@PathVariable Long id) {
        return ApiResponse.ok(service.getCourse(id));
    }

}
