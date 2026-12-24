package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingRegistrationEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrainingRegistrationRepository extends JpaRepository<TrainingRegistrationEntity, Long> {
    List<TrainingRegistrationEntity> findAllByOrderByIdDesc();

    List<TrainingRegistrationEntity> findByCourseIdOrderByIdDesc(Long courseId);

    long countByCourseId(Long courseId);

    Optional<TrainingRegistrationEntity> findFirstByCourseIdAndUserIdOrderByIdDesc(Long courseId, Long userId);

    Optional<TrainingRegistrationEntity> findFirstByCourseIdAndEmailIgnoreCaseOrderByIdDesc(Long courseId, String email);

    List<TrainingRegistrationEntity> findByUserIdOrderByIdDesc(Long userId);
}
