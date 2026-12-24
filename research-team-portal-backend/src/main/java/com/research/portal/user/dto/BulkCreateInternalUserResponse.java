package com.research.portal.user.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * 批量添加内部用户结果。
 *
 * 采用逐条独立事务：单条失败（如邮箱重复）不影响其余成功的行，
 * 失败原因随行号一并返回，便于管理员修正表格后重试。
 */
public class BulkCreateInternalUserResponse {

    private int totalCount;
    private int successCount;
    private int failureCount;

    private List<Success> succeeded = new ArrayList<>();
    private List<Failure> failed = new ArrayList<>();

    public static class Success {
        private Integer rowNumber;
        private Long id;
        private String username;
        private String email;
        private String realName;
        /** 该用户的初始密码，供管理员一次性导出告知本人。 */
        private String password;

        public Integer getRowNumber() {
            return rowNumber;
        }

        public void setRowNumber(Integer rowNumber) {
            this.rowNumber = rowNumber;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getRealName() {
            return realName;
        }

        public void setRealName(String realName) {
            this.realName = realName;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    public static class Failure {
        private Integer rowNumber;
        private String realName;
        private String email;
        private String reason;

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

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    public int getTotalCount() {
        return totalCount;
    }

    public void setTotalCount(int totalCount) {
        this.totalCount = totalCount;
    }

    public int getSuccessCount() {
        return successCount;
    }

    public void setSuccessCount(int successCount) {
        this.successCount = successCount;
    }

    public int getFailureCount() {
        return failureCount;
    }

    public void setFailureCount(int failureCount) {
        this.failureCount = failureCount;
    }

    public List<Success> getSucceeded() {
        return succeeded;
    }

    public void setSucceeded(List<Success> succeeded) {
        this.succeeded = succeeded;
    }

    public List<Failure> getFailed() {
        return failed;
    }

    public void setFailed(List<Failure> failed) {
        this.failed = failed;
    }
}
