package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingAssignmentSubmissionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingAssignmentSubmissionRepository extends JpaRepository<TrainingAssignmentSubmissionEntity, Long> {
    List<TrainingAssignmentSubmissionEntity> findAllByOrderBySubmittedAtDescIdDesc();

    List<TrainingAssignmentSubmissionEntity> findByCourseIdOrderBySubmittedAtDescIdDesc(Long courseId);

    List<TrainingAssignmentSubmissionEntity> findByCourseIdAndUserIdOrderBySubmittedAtDescIdDesc(Long courseId, Long userId);

    long countByCourseId(Long courseId);

    long countByRegistrationId(Long registrationId);
}
