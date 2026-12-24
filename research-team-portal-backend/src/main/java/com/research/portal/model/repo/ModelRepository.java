package com.research.portal.model.repo;

import com.research.portal.model.entity.ModelEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModelRepository extends JpaRepository<ModelEntity, Integer> {

    List<ModelEntity> findByIsDeletedFalse();
}
