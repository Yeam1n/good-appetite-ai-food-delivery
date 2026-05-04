package com.zosh.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImplementation implements EmailService {

    @Autowired
    private JavaMailSender javaMailSender;

    @Override
    public void sendVerificationEmail(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom("moinulislamshakib2003@gmail.com");
        message.setTo(toEmail);
        message.setSubject("Email Verification Code");
        message.setText(
                "Welcome to KHUDHA LAGSE\n\n" +
                        "Your verification code is:\n\n" +
                        code +
                        "\n\nThis code will expire in 10 minutes."
        );

        javaMailSender.send(message);
    }

    @Override
    public void sendEmail(String toEmail, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom("moinulislamshakib2003@gmail.com");
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);

        javaMailSender.send(message);
    }
}