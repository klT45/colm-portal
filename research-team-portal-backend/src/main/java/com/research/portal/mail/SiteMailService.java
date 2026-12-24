package com.research.portal.mail;

import com.research.portal.mail.dto.MailTemplateDto;
import com.research.portal.mail.dto.MailTemplateRequest;
import com.research.portal.mail.dto.SiteMailDto;
import com.research.portal.mail.entity.MailTemplateEntity;
import com.research.portal.mail.entity.SiteMailEntity;
import com.research.portal.mail.repo.MailTemplateRepository;
import com.research.portal.mail.repo.SiteMailRepository;
import com.research.portal.training.entity.TrainingCourseEntity;
import com.research.portal.training.entity.TrainingRegistrationEntity;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SiteMailService {

    public static final String TEMPLATE_TRAINING_APPROVED = "TRAINING_APPROVED";
    public static final String TEMPLATE_TRAINING_REJECTED = "TRAINING_REJECTED";
    public static final String RELATED_TRAINING_REGISTRATION = "TRAINING_REGISTRATION";

    private static final Logger log = LoggerFactory.getLogger(SiteMailService.class);

    private static final String DEFAULT_REJECT_SUBJECT = "CoLM2024 暑期学校报名结果通知";
    private static final String DEFAULT_REJECT_BODY = """
            # CoLM2024 暑期学校报名结果通知

            尊敬的{{name}}：

            感谢您申请参加 CoLM2024 培训班。本次培训共收到超过 300 份申请。为保证培训质量，我们为每位学员配备了助教和上机工位，受限于场地与资源，最大容纳人数有限。因此，很遗憾地通知您，我们未能接受您参加本次 CoLM2024 培训班的申请。

            为推动 CoLM 的广泛使用，CoLM2024 培训班将每年定期于寒暑假举办 1 至 2 次。我们诚挚希望您继续关注和支持 CoLM 的发展，欢迎您下次再次申请，届时我们将酌情优先考虑您的申请。

            再次感谢您的申请，祝您学习工作顺利！

            此致

            敬礼
            """;

    private static final String DEFAULT_APPROVE_SUBJECT = "CoLM2024 暑期学校报名结果通知";
    private static final String DEFAULT_APPROVE_BODY = """
            # CoLM2024 暑期学校报名结果通知

            尊敬的{{name}}：

            感谢您申请参加 CoLM2024 培训班。经过审核，我们很高兴地通知您，您报名的课程「{{courseName}}」已通过审核。

            请留意后续站内邮件与课程通知，按时参加培训并完成相关学习任务。如有疑问，可通过站点联系我们。

            再次感谢您的申请，祝您学习工作顺利！

            此致

            敬礼
            """;

    private final MailTemplateRepository templateRepository;
    private final SiteMailRepository mailRepository;

    public SiteMailService(MailTemplateRepository templateRepository, SiteMailRepository mailRepository) {
        this.templateRepository = templateRepository;
        this.mailRepository = mailRepository;
    }

    @PostConstruct
    public void ensureDefaultTemplates() {
        seedTemplate(TEMPLATE_TRAINING_APPROVED, "培训报名通过通知", DEFAULT_APPROVE_SUBJECT, DEFAULT_APPROVE_BODY);
        seedTemplate(TEMPLATE_TRAINING_REJECTED, "培训报名不通过通知", DEFAULT_REJECT_SUBJECT, DEFAULT_REJECT_BODY);
    }

    public List<MailTemplateDto> listTemplates() {
        ensureDefaultTemplates();
        return templateRepository.findAllByOrderByIdAsc().stream().map(this::toTemplateDto).toList();
    }

    @Transactional
    public MailTemplateDto updateTemplate(Long id, MailTemplateRequest request) {
        MailTemplateEntity entity = templateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Mail template not found: " + id));
        if (request.getName() != null && !request.getName().isBlank()) {
            entity.setName(request.getName().trim());
        }
        if (request.getSubject() != null && !request.getSubject().isBlank()) {
            entity.setSubject(request.getSubject().trim());
        }
        if (request.getBody() != null && !request.getBody().isBlank()) {
            entity.setBody(request.getBody());
        }
        if (request.getEnabled() != null) {
            entity.setEnabled(request.getEnabled());
        }
        templateRepository.save(entity);
        return toTemplateDto(entity);
    }

    public List<SiteMailDto> listMyMails(Long userId) {
        return mailRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(this::toMailDto)
                .toList();
    }

    public long unreadCount(Long userId) {
        return mailRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public SiteMailDto getAndMarkRead(Long userId, Long mailId) {
        SiteMailEntity entity = mailRepository.findByIdAndUserId(mailId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Mail not found: " + mailId));
        if (!Boolean.TRUE.equals(entity.getIsRead())) {
            entity.setIsRead(true);
            mailRepository.save(entity);
        }
        return toMailDto(entity);
    }

    @Transactional
    public void markAllRead(Long userId) {
        mailRepository.markAllRead(userId);
    }

    @Transactional
    public void sendTrainingReviewMail(TrainingRegistrationEntity registration, TrainingCourseEntity course) {
        if (registration == null || registration.getUserId() == null) {
            log.warn("跳过站内信：报名记录缺少用户 ID，registrationId={}", registration == null ? null : registration.getId());
            return;
        }
        String status = registration.getReviewStatus();
        String templateCode = "2".equals(status)
                ? TEMPLATE_TRAINING_APPROVED
                : "-1".equals(status) ? TEMPLATE_TRAINING_REJECTED : null;
        if (templateCode == null) {
            return;
        }

        MailTemplateEntity template = templateRepository.findByCode(templateCode).orElse(null);
        if (template == null || !Boolean.TRUE.equals(template.getEnabled())) {
            log.info("站内信模板未启用或不存在，code={}", templateCode);
            return;
        }

        Map<String, String> values = new LinkedHashMap<>();
        values.put("name", blankToDash(registration.getName()));
        values.put("username", blankToDash(registration.getName()));
        values.put("courseName", course == null ? "" : blankToDash(course.getName()));
        values.put("reviewMark", blankToEmpty(registration.getReviewMark()));
        values.put("email", blankToDash(registration.getEmail()));

        SiteMailEntity mail = new SiteMailEntity();
        mail.setUserId(registration.getUserId());
        mail.setTemplateCode(templateCode);
        mail.setRelatedType(RELATED_TRAINING_REGISTRATION);
        mail.setRelatedId(registration.getId());
        mail.setSubject(render(template.getSubject(), values));
        mail.setBody(render(template.getBody(), values));
        mail.setIsRead(false);
        mailRepository.save(mail);
    }

    private void seedTemplate(String code, String name, String subject, String body) {
        if (templateRepository.existsByCode(code)) {
            return;
        }
        MailTemplateEntity entity = new MailTemplateEntity();
        entity.setCode(code);
        entity.setName(name);
        entity.setSubject(subject);
        entity.setBody(body.strip());
        entity.setEnabled(true);
        templateRepository.save(entity);
    }

    static String render(String template, Map<String, String> values) {
        if (template == null) {
            return "";
        }
        String result = template;
        for (Map.Entry<String, String> entry : values.entrySet()) {
            String value = entry.getValue() == null ? "" : entry.getValue();
            result = result.replace("{{" + entry.getKey() + "}}", value);
        }
        return result;
    }

    private static String blankToDash(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }
        return value.trim();
    }

    private static String blankToEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private MailTemplateDto toTemplateDto(MailTemplateEntity entity) {
        MailTemplateDto dto = new MailTemplateDto();
        dto.setId(entity.getId());
        dto.setCode(entity.getCode());
        dto.setName(entity.getName());
        dto.setSubject(entity.getSubject());
        dto.setBody(entity.getBody());
        dto.setEnabled(entity.getEnabled());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    private SiteMailDto toMailDto(SiteMailEntity entity) {
        SiteMailDto dto = new SiteMailDto();
        dto.setId(entity.getId());
        dto.setTemplateCode(entity.getTemplateCode());
        dto.setRelatedType(entity.getRelatedType());
        dto.setRelatedId(entity.getRelatedId());
        dto.setSubject(entity.getSubject());
        dto.setBody(entity.getBody());
        dto.setIsRead(entity.getIsRead());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
