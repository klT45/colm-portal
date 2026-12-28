package com.research.portal.forum;

import com.research.portal.forum.dto.CreateFeedbackRequest;
import com.research.portal.forum.dto.FeedbackDto;
import com.research.portal.forum.dto.ReplyFeedbackRequest;
import com.research.portal.forum.entity.FeedbackEntity;
import com.research.portal.forum.repo.FeedbackRepository;
import com.research.portal.user.UserService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ForumService {

    private final FeedbackRepository feedbackRepository;
    private final UserService userService;

    public ForumService(FeedbackRepository feedbackRepository, UserService userService) {
        this.feedbackRepository = feedbackRepository;
        this.userService = userService;
    }

    @Transactional
    public FeedbackDto createFeedback(Long userId, CreateFeedbackRequest request) {
        FeedbackEntity entity = new FeedbackEntity();
        entity.setUserId(userId);
        entity.setTitle(request.getTitle());
        entity.setContent(request.getContent());
        entity.setStatus("pending");
        
        FeedbackEntity saved = feedbackRepository.save(entity);
        return toDto(saved, userService.getUsernames(Set.of(saved.getUserId())));
    }

    public List<FeedbackDto> getMyFeedbacks(Long userId) {
        return toDtos(feedbackRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    public List<FeedbackDto> getAllFeedbacks() {
        return toDtos(feedbackRepository.findAllByOrderByCreatedAtDesc());
    }

    @Transactional
    public FeedbackDto replyFeedback(Long feedbackId, ReplyFeedbackRequest request) {
        FeedbackEntity entity = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new EntityNotFoundException("Feedback not found"));
        
        entity.setAdminReply(request.getAdminReply());
        if (request.getStatus() != null) {
            entity.setStatus(request.getStatus());
        }
        
        FeedbackEntity saved = feedbackRepository.save(entity);
        return toDto(saved, userService.getUsernames(Set.of(saved.getUserId())));
    }

    private List<FeedbackDto> toDtos(List<FeedbackEntity> feedbacks) {
        Set<Long> userIds = feedbacks.stream().map(FeedbackEntity::getUserId).collect(Collectors.toSet());
        Map<Long, String> usernames = userService.getUsernames(userIds);
        return feedbacks.stream().map(item -> toDto(item, usernames)).toList();
    }

    private FeedbackDto toDto(FeedbackEntity entity, Map<Long, String> usernames) {
        FeedbackDto dto = new FeedbackDto();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setTitle(entity.getTitle());
        dto.setContent(entity.getContent());
        dto.setStatus(entity.getStatus());
        dto.setAdminReply(entity.getAdminReply());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        dto.setUsername(usernames.get(entity.getUserId()));
        return dto;
    }
}
