package com.zosh.request;

import lombok.Data;

@Data
public class ForgotPasswordVerifyRequest {
    private String email;
    private String code;
}