package com.research.portal.document.repo;

import com.research.portal.document.entity.DocEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocRepository extends JpaRepository<DocEntity, Integer> {
    List<DocEntity> findByTypeIdAndIsDeletedFalse(Integer typeId);
    List<DocEntity> findByIsDeletedFalse();
}
