package com.zosh.service;

public interface PasswordResetService {

    void sendResetLink(String email) throws Exception;

    void resetPassword(String token, String newPassword) throws Exception;
}