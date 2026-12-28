package com.research.portal.forum;

import com.research.portal.common.ApiResponse;
import com.research.portal.forum.dto.CreateFeedbackRequest;
import com.research.portal.forum.dto.FeedbackDto;
import com.research.portal.forum.dto.ReplyFeedbackRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/forum")
public class ForumController {

    private final ForumService forumService;

    public ForumController(ForumService forumService) {
        this.forumService = forumService;
    }

    @PostMapping("/feedbacks")
    public ApiResponse<FeedbackDto> createFeedback(
            Authentication authentication,
            @Valid @RequestBody CreateFeedbackRequest request) {
        Long userId = authentication == null ? null : (Long) authentication.getPrincipal();
        if (userId == null) {
            throw new BadCredentialsException("Unauthorized");
        }
        FeedbackDto feedback = forumService.createFeedback(userId, request);
        return ApiResponse.ok(feedback);
    }

    @GetMapping("/feedbacks/my")
    public ApiResponse<List<FeedbackDto>> getMyFeedbacks(
            Authentication authentication) {
        Long userId = authentication == null ? null : (Long) authentication.getPrincipal();
        if (userId == null) {
            throw new BadCredentialsException("Unauthorized");
        }
        List<FeedbackDto> feedbacks = forumService.getMyFeedbacks(userId);
        return ApiResponse.ok(feedbacks);
    }

    @GetMapping("/feedbacks/all")
    public ApiResponse<List<FeedbackDto>> getAllFeedbacks() {
        List<FeedbackDto> feedbacks = forumService.getAllFeedbacks();
        return ApiResponse.ok(feedbacks);
    }

    @PutMapping("/feedbacks/{id}/reply")
    public ApiResponse<FeedbackDto> replyFeedback(
            @PathVariable Long id,
            @Valid @RequestBody ReplyFeedbackRequest request) {
        FeedbackDto feedback = forumService.replyFeedback(id, request);
        return ApiResponse.ok(feedback);
    }
}
