package com.research.portal.auth;

import com.research.portal.auth.dto.*;
import com.research.portal.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    public AuthController(AuthService authService, PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok(authService.register(request));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        return ApiResponse.ok(authService.refresh(request));
    }

    /**
     * 发送找回密码验证码到注册邮箱。
     *
     * 为防邮箱枚举，邮箱未注册时同样返回成功（不发信）。
     */
    @PostMapping("/password/forgot")
    public ApiResponse<ForgotPasswordResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ApiResponse.ok(passwordResetService.sendVerificationCode(request.getEmail()));
    }

    /** 校验邮箱验证码并设置新密码。 */
    @PostMapping("/password/reset")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return ApiResponse.ok(null);
    }

    @GetMapping("/me")
    public ApiResponse<UserInfo> me(Authentication authentication) {
        Long userId = authentication == null ? null : (Long) authentication.getPrincipal();
        if (userId == null) {
            throw new org.springframework.security.authentication.BadCredentialsException("Unauthorized");
        }
        return ApiResponse.ok(authService.me(userId));
    }
}
