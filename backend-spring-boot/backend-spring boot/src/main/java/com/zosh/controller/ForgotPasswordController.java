package com.zosh.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.request.ForgotPasswordResetRequest;
import com.zosh.request.ForgotPasswordSendRequest;
import com.zosh.request.ForgotPasswordVerifyRequest;
import com.zosh.service.ForgotPasswordService;

@RestController
@RequestMapping("/auth/forgot-password")
public class ForgotPasswordController {

    @Autowired
    private ForgotPasswordService forgotPasswordService;

    @PostMapping("/send-code")
    public ResponseEntity<Map<String, Object>> sendCode(
            @RequestBody ForgotPasswordSendRequest request) throws Exception {

        forgotPasswordService.sendCode(request.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Verification code sent to email");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-code")
    public ResponseEntity<Map<String, Object>> verifyCode(
            @RequestBody ForgotPasswordVerifyRequest request) throws Exception {

        forgotPasswordService.verifyCode(request.getEmail(), request.getCode());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Verification code verified");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(
            @RequestBody ForgotPasswordResetRequest request) throws Exception {

        forgotPasswordService.resetPassword(
                request.getEmail(),
                request.getCode(),
                request.getNewPassword()
        );

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Password reset successful");

        return ResponseEntity.ok(response);
    }
}