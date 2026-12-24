package com.research.portal.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/** 找回密码（邮箱验证码）相关配置，对应 application.yml 的 app.password-reset.*。 */
@Component
@ConfigurationProperties(prefix = "app.password-reset")
public class PasswordResetProperties {

    /** 验证码有效期（分钟）。 */
    private long codeTtlMinutes = 10;

    /** 同一邮箱两次发送验证码的最小间隔（秒），用于限流。 */
    private long resendIntervalSeconds = 60;

    /** 单个验证码允许的最大校验失败次数，超过后作废，需重新获取。 */
    private int maxVerifyAttempts = 5;

    /** 发件人地址，留空则回退到 spring.mail.username。 */
    private String from = "";

    /** 未配置邮件服务器时，是否把验证码写入后端日志（便于本地联调，生产建议 false）。 */
    private boolean logCodeWhenMailDisabled = true;

    public long getCodeTtlMinutes() {
        return codeTtlMinutes;
    }

    public void setCodeTtlMinutes(long codeTtlMinutes) {
        this.codeTtlMinutes = codeTtlMinutes;
    }

    public long getResendIntervalSeconds() {
        return resendIntervalSeconds;
    }

    public void setResendIntervalSeconds(long resendIntervalSeconds) {
        this.resendIntervalSeconds = resendIntervalSeconds;
    }

    public int getMaxVerifyAttempts() {
        return maxVerifyAttempts;
    }

    public void setMaxVerifyAttempts(int maxVerifyAttempts) {
        this.maxVerifyAttempts = maxVerifyAttempts;
    }

    public String getFrom() {
        return from;
    }

    public void setFrom(String from) {
        this.from = from;
    }

    public boolean isLogCodeWhenMailDisabled() {
        return logCodeWhenMailDisabled;
    }

    public void setLogCodeWhenMailDisabled(boolean logCodeWhenMailDisabled) {
        this.logCodeWhenMailDisabled = logCodeWhenMailDisabled;
    }
}
