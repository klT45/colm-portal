package com.research.portal.forum.repo;

import com.research.portal.forum.entity.FeedbackEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<FeedbackEntity, Long> {
    List<FeedbackEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<FeedbackEntity> findAllByOrderByCreatedAtDesc();
}
