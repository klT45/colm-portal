package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingCourseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingCourseRepository extends JpaRepository<TrainingCourseEntity, Long> {
    List<TrainingCourseEntity> findAllByOrderByStartDateDescIdDesc();
}
