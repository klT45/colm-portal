package com.research.portal.training;

import com.research.portal.common.FileDownloadUtil;
import com.research.portal.mail.SiteMailService;
import com.research.portal.training.dto.TrainingCourseDetailDto;
import com.research.portal.training.entity.TrainingAssignmentSubmissionEntity;
import com.research.portal.training.entity.TrainingRegistrationEntity;
import com.research.portal.training.repo.*;
import com.research.portal.user.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class TrainingQueryTest {
    private final TrainingRegistrationRepository registrations = mock(TrainingRegistrationRepository.class);
    private final TrainingCourseRepository courses = mock(TrainingCourseRepository.class);
    private final TrainingAssignmentSubmissionRepository submissions = mock(TrainingAssignmentSubmissionRepository.class);
    private final TrainingCourseService courseService = mock(TrainingCourseService.class);
    private final UserService users = mock(UserService.class);
    private final TrainingRegistrationService service = new TrainingRegistrationService(registrations, courses, users,
            submissions, mock(SiteMailService.class));
    private final TrainingCourseWorkspaceService workspace = new TrainingCourseWorkspaceService(courseService, courses,
            registrations, mock(TrainingMaterialRepository.class), submissions, mock(TrainingPrivateFileStorage.class),
            mock(FileDownloadUtil.class));

    @Test
    void registrationListKeepsLegacyEntriesWithoutACourse() {
        TrainingRegistrationEntity item = new TrainingRegistrationEntity();
        item.setCourseId(3L);
        when(users.requireEmail(7L)).thenReturn("lin@example.org");
        when(registrations.findByUserIdOrderByIdDesc(7L)).thenReturn(List.of(item, new TrainingRegistrationEntity()));
        when(courses.namesById(Set.of(3L))).thenReturn(Map.of(3L, "CoLM"));

        assertThat(service.listMyRegistrations(7L)).extracting("courseName").containsExactly("CoLM", null);
        verify(users).requireEmail(7L);
        verify(courses).namesById(Set.of(3L));
        verifyNoMoreInteractions(courses);
    }

    @Test
    void statusStillFindsLegacyRegistrationByAccountEmail() {
        when(users.requireEmail(7L)).thenReturn("lin@example.org");
        TrainingRegistrationEntity legacy = new TrainingRegistrationEntity();
        when(registrations.findFirstByCourseIdAndEmailIgnoreCaseOrderByIdDesc(3L, "lin@example.org"))
                .thenReturn(Optional.of(legacy));
        assertThat(service.findMyStatus(3L, 7L)).isNotNull();
        assertThat(legacy.getUserId()).isEqualTo(7L);
        verify(registrations).save(legacy);
    }

    @Test
    void adminSubmissionsLoadCourseNamesOnce() {
        TrainingAssignmentSubmissionEntity item = new TrainingAssignmentSubmissionEntity();
        item.setCourseId(3L);
        when(submissions.findAllByOrderBySubmittedAtDescIdDesc()).thenReturn(List.of(item, item));
        when(courses.namesById(Set.of(3L))).thenReturn(Map.of(3L, "CoLM"));
        assertThat(workspace.listAdminSubmissions(null)).extracting("courseName").containsExactly("CoLM", "CoLM");
        verify(courses).namesById(Set.of(3L));
        verifyNoMoreInteractions(courses);
    }

    @Test
    void onlyApprovedUsersReceiveWorkspaceAndCourseNameIsReused() {
        TrainingRegistrationEntity item = new TrainingRegistrationEntity();
        when(registrations.findFirstByCourseIdAndUserIdOrderByIdDesc(3L, 7L)).thenReturn(Optional.of(item));
        assertThatThrownBy(() -> workspace.getWorkspace(3L, 7L)).isInstanceOf(AccessDeniedException.class);
        verifyNoInteractions(courseService, submissions);
        item.setReviewStatus("2");
        TrainingCourseDetailDto course = new TrainingCourseDetailDto();
        course.setName("CoLM");
        when(courseService.getCourseWithMaterials(3L)).thenReturn(course);
        when(submissions.findByCourseIdAndUserIdOrderBySubmittedAtDescIdDesc(3L, 7L))
                .thenReturn(List.of(new TrainingAssignmentSubmissionEntity()));
        var result = workspace.getWorkspace(3L, 7L);
        assertThat(result.getRegistration().getCourseName()).isEqualTo("CoLM");
        assertThat(result.getSubmissions()).extracting("courseName").containsExactly("CoLM");
        verifyNoInteractions(courses);
    }
}
