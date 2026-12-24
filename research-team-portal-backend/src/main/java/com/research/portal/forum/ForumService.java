package com.research.portal.forum;

import com.research.portal.forum.dto.CreateFeedbackRequest;
import com.research.portal.forum.dto.FeedbackDto;
import com.research.portal.forum.dto.ReplyFeedbackRequest;
import com.research.portal.forum.entity.FeedbackEntity;
import com.research.portal.forum.repo.FeedbackRepository;
import com.research.portal.user.entity.UserEntity;
import com.research.portal.user.repo.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ForumService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public ForumService(FeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public FeedbackDto createFeedback(Long userId, CreateFeedbackRequest request) {
        FeedbackEntity entity = new FeedbackEntity();
        entity.setUserId(userId);
        entity.setTitle(request.getTitle());
        entity.setContent(request.getContent());
        entity.setStatus("pending");
        
        FeedbackEntity saved = feedbackRepository.save(entity);
        return toDto(saved);
    }

    public List<FeedbackDto> getMyFeedbacks(Long userId) {
        return feedbackRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<FeedbackDto> getAllFeedbacks() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public FeedbackDto replyFeedback(Long feedbackId, ReplyFeedbackRequest request) {
        FeedbackEntity entity = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new RuntimeException("Feedback not found"));
        
        entity.setAdminReply(request.getAdminReply());
        if (request.getStatus() != null) {
            entity.setStatus(request.getStatus());
        }
        
        FeedbackEntity saved = feedbackRepository.save(entity);
        return toDto(saved);
    }

    private FeedbackDto toDto(FeedbackEntity entity) {
        FeedbackDto dto = new FeedbackDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setTitle(entity.getTitle());
        dto.setContent(entity.getContent());
        dto.setStatus(entity.getStatus());
        dto.setAdminReply(entity.getAdminReply());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        
        userRepository.findByIdAndDeletedId(entity.getUserId(), UserEntity.NOT_DELETED).ifPresent(user -> {
            dto.setUsername(user.getUsername());
        });
        
        return dto;
    }
}
