package com.research.portal.mail.repo;

import com.research.portal.mail.entity.SiteMailEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SiteMailRepository extends JpaRepository<SiteMailEntity, Long> {
    List<SiteMailEntity> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    Optional<SiteMailEntity> findByIdAndUserId(Long id, Long userId);

    long countByUserIdAndIsReadFalse(Long userId);

    @Modifying
    @Query("update SiteMailEntity m set m.isRead = true where m.userId = :userId and m.isRead = false")
    int markAllRead(@Param("userId") Long userId);
}
