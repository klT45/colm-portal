package com.research.portal.document.repo;

import com.research.portal.document.entity.SoftwareEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SoftwareRepository extends JpaRepository<SoftwareEntity, Integer> {
}
