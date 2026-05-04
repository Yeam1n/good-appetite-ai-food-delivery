package com.zosh.service;

public interface ForgotPasswordService {

    void sendCode(String email) throws Exception;

    void verifyCode(String email, String code) throws Exception;

    void resetPassword(String email, String code, String newPassword) throws Exception;
}