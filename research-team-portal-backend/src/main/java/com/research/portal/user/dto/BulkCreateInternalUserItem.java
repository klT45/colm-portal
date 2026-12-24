package com.research.portal.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/** 批量导入的单条内部用户。 */
public class BulkCreateInternalUserItem {

    /** 表格中的行号（从 1 开始，含表头偏移由前端计算），仅用于回显失败位置。 */
    private Integer rowNumber;

    @NotBlank(message = "真实姓名不能为空")
    private String realName;

    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;

    /** 登录用户名。留空则由后端按邮箱前缀推导。 */
    private String username;

    /** 手机号可选。 */
    private String phone;

    /** 默认密码（姓名拼音 + 123）。留空则由后端随机生成。 */
    private String password;

    public Integer getRowNumber() {
        return rowNumber;
    }

    public void setRowNumber(Integer rowNumber) {
        this.rowNumber = rowNumber;
    }

    public String getRealName() {
        return realName;
    }

    public void setRealName(String realName) {
        this.realName = realName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
