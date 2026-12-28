package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingCourseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

public interface TrainingCourseRepository extends JpaRepository<TrainingCourseEntity, Long> {
    List<TrainingCourseEntity> findAllByOrderByStartDateDescIdDesc();

    record CourseName(Long id, String name) {}

    List<CourseName> findAllByIdIn(Set<Long> ids);

    default Map<Long, String> namesById(Set<Long> ids) {
        Map<Long, String> names = new HashMap<>();
        if (!ids.isEmpty()) {
            findAllByIdIn(ids).forEach(course -> names.put(course.id(), course.name()));
        }
        return names;
    }
}
