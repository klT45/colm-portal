package com.research.portal.user;

import com.research.portal.common.ApiResponse;
import com.research.portal.user.dto.BulkCreateInternalUserRequest;
import com.research.portal.user.dto.BulkCreateInternalUserResponse;
import com.research.portal.user.dto.CreateInternalUserRequest;
import com.research.portal.user.dto.CreateInternalUserResponse;
import com.research.portal.user.dto.InternalUserDto;
import com.research.portal.user.dto.RegisteredUserDto;
import com.research.portal.user.dto.UpdateInternalUserRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @PostMapping("/internal")
    public ApiResponse<CreateInternalUserResponse> createInternalUser(@Valid @RequestBody CreateInternalUserRequest request) {
        return ApiResponse.ok(adminUserService.createInternalUser(request));
    }

    /** 批量添加内部用户。逐行独立处理，返回每行成功/失败明细。 */
    @PostMapping("/internal/bulk")
    public ApiResponse<BulkCreateInternalUserResponse> bulkCreateInternalUsers(
            @Valid @RequestBody BulkCreateInternalUserRequest request) {
        return ApiResponse.ok(adminUserService.bulkCreateInternalUsers(request));
    }

    @GetMapping("/internal")
    public ApiResponse<List<InternalUserDto>> listInternalUsers() {
        return ApiResponse.ok(adminUserService.listInternalUsers());
    }

    /** 公开注册用户列表（含注册资料：国家、地区、身份、机构、研究方向等）。 */
    @GetMapping("/registered")
    public ApiResponse<List<RegisteredUserDto>> listRegisteredUsers() {
        return ApiResponse.ok(adminUserService.listRegisteredUsers());
    }

    @PutMapping("/registered/{id}/enabled")
    public ApiResponse<Void> setRegisteredEnabled(@PathVariable Long id, @RequestParam boolean enabled) {
        adminUserService.setRegisteredEnabled(id, enabled);
        return ApiResponse.ok(null);
    }

    @DeleteMapping("/registered/{id}")
    public ApiResponse<Void> deleteRegisteredUser(@PathVariable Long id) {
        adminUserService.deleteRegisteredUser(id);
        return ApiResponse.ok(null);
    }

    @GetMapping("/internal/{id}")
    public ApiResponse<InternalUserDto> getInternalUser(@PathVariable Long id) {
        return ApiResponse.ok(adminUserService.getInternalUser(id));
    }

    @PutMapping("/internal/{id}")
    public ApiResponse<InternalUserDto> updateInternalUser(@PathVariable Long id, @Valid @RequestBody UpdateInternalUserRequest request) {
        return ApiResponse.ok(adminUserService.updateInternalUser(id, request));
    }

    @DeleteMapping("/internal/{id}")
    public ApiResponse<Void> deleteInternalUser(@PathVariable Long id) {
        adminUserService.deleteInternalUser(id);
        return ApiResponse.ok(null);
    }

    @GetMapping("/internal/{id}/password")
    public ApiResponse<String> viewUserPassword(@PathVariable Long id) {
        return ApiResponse.ok(adminUserService.getUserPassword(id));
    }
}
