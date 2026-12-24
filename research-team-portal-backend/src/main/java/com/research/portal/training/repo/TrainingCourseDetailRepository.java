package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingCourseDetailEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingCourseDetailRepository extends JpaRepository<TrainingCourseDetailEntity, Long> {
    List<TrainingCourseDetailEntity> findByCourseIdOrderByStartTimeAscIdAsc(Long courseId);

    long countByCourseId(Long courseId);

    void deleteByCourseId(Long courseId);
}
