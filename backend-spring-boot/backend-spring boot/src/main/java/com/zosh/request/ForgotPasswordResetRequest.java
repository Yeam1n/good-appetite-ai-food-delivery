package com.zosh.request;

import lombok.Data;

@Data
public class ForgotPasswordResetRequest {
    private String email;
    private String code;
    private String newPassword;
}