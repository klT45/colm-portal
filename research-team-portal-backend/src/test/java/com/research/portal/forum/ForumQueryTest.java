package com.research.portal.forum;

import com.research.portal.forum.dto.FeedbackDto;
import com.research.portal.forum.entity.FeedbackEntity;
import com.research.portal.forum.repo.FeedbackRepository;
import com.research.portal.user.UserService;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class ForumQueryTest {
    @Test
    void requestsDistinctAuthorsOncePreservingOrderAndMissingUsers() {
        FeedbackRepository feedbacks = mock(FeedbackRepository.class);
        UserService users = mock(UserService.class);
        when(feedbacks.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(feedback(7L), feedback(8L), feedback(7L)));
        when(users.getUsernames(Set.of(7L, 8L))).thenReturn(Map.of(7L, "Lin"));

        assertThat(new ForumService(feedbacks, users).getAllFeedbacks())
                .extracting(FeedbackDto::getUsername).containsExactly("Lin", null, "Lin");
        verify(users).getUsernames(Set.of(7L, 8L));
        verifyNoMoreInteractions(users);
    }

    private FeedbackEntity feedback(Long userId) {
        FeedbackEntity feedback = new FeedbackEntity();
        feedback.setUserId(userId);
        return feedback;
    }
}
