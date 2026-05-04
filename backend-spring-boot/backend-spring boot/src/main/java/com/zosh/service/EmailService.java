package com.zosh.service;

public interface EmailService {

    void sendVerificationEmail(String toEmail, String code);

    void sendEmail(String toEmail, String subject, String body);
}