package com.research.portal.user.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * 批量添加内部用户请求。
 *
 * 由前端解析姓名/邮箱表格后提交。每行的默认密码为「姓名拼音 + 123」，
 * 由前端生成并随请求下发，便于导入前在界面上预览确认。
 */
public class BulkCreateInternalUserRequest {

    @NotEmpty(message = "导入列表不能为空")
    @Size(max = 500, message = "单次最多导入 500 条")
    @Valid
    private List<BulkCreateInternalUserItem> items;

    public List<BulkCreateInternalUserItem> getItems() {
        return items;
    }

    public void setItems(List<BulkCreateInternalUserItem> items) {
        this.items = items;
    }
}
