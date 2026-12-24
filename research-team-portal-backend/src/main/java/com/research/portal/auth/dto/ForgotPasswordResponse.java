package com.research.portal.auth.dto;

/**
 * 发送验证码的结果。
 *
 * 注意：为避免邮箱枚举，无论邮箱是否已注册，本响应都保持一致
 * （sent 仅反映「邮件服务器是否已配置」，不反映邮箱是否存在）。
 */
public class ForgotPasswordResponse {

    /** 邮件服务器是否已配置。false 表示当前环境不发信，验证码只写入后端日志。 */
    private boolean mailConfigured;

    /** 验证码有效期（分钟），供前端提示文案使用。 */
    private long expiresInMinutes;

    public ForgotPasswordResponse() {
    }

    public ForgotPasswordResponse(boolean mailConfigured, long expiresInMinutes) {
        this.mailConfigured = mailConfigured;
        this.expiresInMinutes = expiresInMinutes;
    }

    public boolean isMailConfigured() {
        return mailConfigured;
    }

    public void setMailConfigured(boolean mailConfigured) {
        this.mailConfigured = mailConfigured;
    }

    public long getExpiresInMinutes() {
        return expiresInMinutes;
    }

    public void setExpiresInMinutes(long expiresInMinutes) {
        this.expiresInMinutes = expiresInMinutes;
    }
}
