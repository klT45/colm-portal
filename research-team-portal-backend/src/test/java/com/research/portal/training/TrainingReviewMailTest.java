package com.research.portal.training;

import com.research.portal.mail.SiteMailService;
import com.research.portal.mail.entity.MailTemplateEntity;
import com.research.portal.mail.entity.SiteMailEntity;
import com.research.portal.mail.repo.MailTemplateRepository;
import com.research.portal.mail.repo.SiteMailRepository;
import com.research.portal.training.dto.UpdateTrainingRegistrationReviewRequest;
import com.research.portal.training.entity.TrainingCourseEntity;
import com.research.portal.training.entity.TrainingRegistrationEntity;
import com.research.portal.training.repo.TrainingAssignmentSubmissionRepository;
import com.research.portal.training.repo.TrainingCourseRepository;
import com.research.portal.training.repo.TrainingRegistrationRepository;
import com.research.portal.user.repo.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class TrainingReviewMailTest {
    private final TrainingRegistrationRepository registrations = mock(TrainingRegistrationRepository.class);
    private final TrainingCourseRepository courses = mock(TrainingCourseRepository.class);
    private final MailTemplateRepository templates = mock(MailTemplateRepository.class);
    private final SiteMailRepository mails = mock(SiteMailRepository.class);
    private final TrainingRegistrationService service = new TrainingRegistrationService(registrations, courses,
            mock(UserRepository.class), mock(TrainingAssignmentSubmissionRepository.class), new SiteMailService(templates, mails));
    private final TrainingRegistrationEntity registration = new TrainingRegistrationEntity();
    private final UpdateTrainingRegistrationReviewRequest request = new UpdateTrainingRegistrationReviewRequest();

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(registration, "id", 12L);
        registration.setUserId(7L);
        registration.setName(" Lin ");
        when(registrations.findById(12L)).thenReturn(Optional.of(registration));
    }

    @ParameterizedTest
    @CsvSource({"2,TRAINING_APPROVED", "-1,TRAINING_REJECTED"})
    void finalReviewRendersTemplateForApplicant(String status, String code) {
        registration.setCourseId(3L);
        TrainingCourseEntity course = new TrainingCourseEntity();
        course.setName(" CoLM ");
        when(courses.findById(3L)).thenReturn(Optional.of(course));
        MailTemplateEntity template = new MailTemplateEntity();
        template.setEnabled(true);
        template.setSubject("{{name}} / {{courseName}}");
        template.setBody("{{username}}: {{reviewMark}} [{{email}}]");
        when(templates.findByCode(code)).thenReturn(Optional.of(template));
        request.setReviewStatus(status);
        request.setReviewMark(" note ");

        service.updateReview(12L, request);

        assertThat(registration.getReviewAt()).isNotNull();
        ArgumentCaptor<SiteMailEntity> saved = ArgumentCaptor.forClass(SiteMailEntity.class);
        verify(mails).save(saved.capture());
        SiteMailEntity mail = saved.getValue();
        assertThat(mail.getUserId()).isEqualTo(7L);
        assertThat(mail.getRelatedId()).isEqualTo(12L);
        assertThat(mail.getRelatedType()).isEqualTo("TRAINING_REGISTRATION");
        assertThat(mail.getTemplateCode()).isEqualTo(code);
        assertThat(mail.getSubject()).isEqualTo("Lin / CoLM");
        assertThat(mail.getBody()).isEqualTo("Lin: note []");
        assertThat(mail.getIsRead()).isFalse();
    }

    @Test
    void pendingReviewDoesNotSendMail() {
        request.setReviewStatus("1");
        service.updateReview(12L, request);
        assertThat(registration.getReviewAt()).isNull();
        verifyNoInteractions(templates, mails);
    }

    @Test
    void disabledTemplateDoesNotPreventReview() {
        MailTemplateEntity template = new MailTemplateEntity();
        template.setEnabled(false);
        when(templates.findByCode("TRAINING_APPROVED")).thenReturn(Optional.of(template));
        request.setReviewStatus("2");
        service.updateReview(12L, request);
        verify(registrations).save(registration);
        assertThat(registration.getReviewAt()).isNotNull();
        verifyNoInteractions(mails);
    }
}
