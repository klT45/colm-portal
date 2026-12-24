package com.research.portal.training.repo;

import com.research.portal.training.entity.TrainingMaterialEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingMaterialRepository extends JpaRepository<TrainingMaterialEntity, Long> {
    List<TrainingMaterialEntity> findAllByOrderByUploadTimeDescIdDesc();

    List<TrainingMaterialEntity> findByCourseIdOrderByUploadTimeDescIdDesc(Long courseId);

    long countByCourseId(Long courseId);

    void deleteByCourseId(Long courseId);
}
