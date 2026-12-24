package com.research.portal.pagecontent.repo;

import com.research.portal.pagecontent.entity.PageContentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PageContentRepository extends JpaRepository<PageContentEntity, Long> {
    Optional<PageContentEntity> findByPageKey(String pageKey);
}
