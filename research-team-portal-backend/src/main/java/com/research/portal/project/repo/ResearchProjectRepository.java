package com.research.portal.project.repo;

import com.research.portal.project.entity.ResearchProjectEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResearchProjectRepository extends JpaRepository<ResearchProjectEntity, Integer> {
    List<ResearchProjectEntity> findByIsDeletedFalse();
}
