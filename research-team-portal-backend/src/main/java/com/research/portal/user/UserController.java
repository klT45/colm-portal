package com.research.portal.user;

import com.research.portal.auth.dto.UserInfo;
import com.research.portal.common.ApiResponse;
import com.research.portal.user.dto.UpdateMeRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PutMapping("/me")
    public ApiResponse<UserInfo> updateMe(Authentication authentication, @Valid @RequestBody UpdateMeRequest request) {
        Long userId = authentication == null ? null : (Long) authentication.getPrincipal();
        if (userId == null) {
            throw new org.springframework.security.authentication.BadCredentialsException("Unauthorized");
        }
        return ApiResponse.ok(userService.updateMe(userId, request));
    }
}
