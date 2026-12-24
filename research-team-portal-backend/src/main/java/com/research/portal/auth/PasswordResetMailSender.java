package com.research.portal.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.mail.MailProperties;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * 发送找回密码验证码邮件。
 *
 * 邮件服务器未配置（spring.mail.host 为空）时不抛异常，而是按配置把验证码写入后端日志，
 * 让找回密码流程在本地/未接入 SMTP 的环境下依然可联调。生产环境配好 SMTP 后自动走真实发信。
 */
@Component
public class PasswordResetMailSender {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetMailSender.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final MailProperties mailProperties;
    private final PasswordResetProperties properties;

    public PasswordResetMailSender(ObjectProvider<JavaMailSender> mailSenderProvider,
                                   MailProperties mailProperties,
                                   PasswordResetProperties properties) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailProperties = mailProperties;
        this.properties = properties;
    }

    /** 邮件服务器是否已配置。 */
    public boolean isMailConfigured() {
        String host = mailProperties.getHost();
        return host != null && !host.isBlank();
    }

    /**
     * 发送验证码。
     *
     * @return true 表示已实际投递邮件；false 表示未配置邮件服务器，验证码只落到了日志。
     */
    public boolean sendVerificationCode(String toEmail, String code) {
        if (!isMailConfigured()) {
            if (properties.isLogCodeWhenMailDisabled()) {
                log.warn("邮件服务器未配置（spring.mail.host 为空），找回密码验证码未发送。"
                        + " 收件人={}, 验证码={}, 有效期={}分钟。"
                        + " 如需真实发信，请配置环境变量 MAIL_HOST / MAIL_USERNAME / MAIL_PASSWORD。",
                        toEmail, code, properties.getCodeTtlMinutes());
            } else {
                log.warn("邮件服务器未配置，找回密码验证码未发送。收件人={}", toEmail);
            }
            return false;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.error("JavaMailSender 不可用，无法发送找回密码验证码。收件人={}", toEmail);
            return false;
        }

        String from = properties.getFrom() == null || properties.getFrom().isBlank()
                ? mailProperties.getUsername()
                : properties.getFrom();

        SimpleMailMessage message = new SimpleMailMessage();
        if (from != null && !from.isBlank()) {
            message.setFrom(from);
        }
        message.setTo(toEmail);
        message.setSubject("【科研团队门户】密码重置验证码");
        message.setText(buildBody(code));

        try {
            mailSender.send(message);
            log.info("找回密码验证码邮件已发送。收件人={}", toEmail);
            return true;
        } catch (Exception e) {
            // 不把 SMTP 细节返回给前端，避免泄露服务器信息；同时不暴露邮箱是否注册。
            log.error("找回密码验证码邮件发送失败。收件人={}, 原因={}", toEmail, e.getMessage(), e);
            throw new IllegalStateException("验证码邮件发送失败，请稍后重试或联系管理员");
        }
    }

    private String buildBody(String code) {
        return """
                您好，

                您正在重置科研团队门户的账号密码。验证码如下：

                    %s

                验证码 %d 分钟内有效，请勿转发给他人。
                如果这不是您本人的操作，请忽略本邮件，您的密码不会发生变化。

                —— 科研团队门户
                """.formatted(code, properties.getCodeTtlMinutes());
    }
}
