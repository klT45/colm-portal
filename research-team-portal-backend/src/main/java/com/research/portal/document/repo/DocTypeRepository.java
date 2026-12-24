package com.research.portal.document.repo;

import com.research.portal.document.entity.DocTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DocTypeRepository extends JpaRepository<DocTypeEntity, Integer> {
}
