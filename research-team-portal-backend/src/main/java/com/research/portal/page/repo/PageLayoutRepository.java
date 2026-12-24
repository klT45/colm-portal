package com.research.portal.page.repo;

import com.research.portal.page.entity.PageLayoutEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PageLayoutRepository extends JpaRepository<PageLayoutEntity, Long> {
    Optional<PageLayoutEntity> findByPageKey(String pageKey);
}
