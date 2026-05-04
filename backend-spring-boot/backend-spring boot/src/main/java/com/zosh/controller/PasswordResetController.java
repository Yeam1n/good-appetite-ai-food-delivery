package com.zosh.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.service.PasswordResetService;

@RestController
@RequestMapping("/auth/forgot-password")
public class PasswordResetController {

    @Autowired
    private PasswordResetService passwordResetService;

    @PostMapping("/send")
    public ResponseEntity<?> sendResetLink(@RequestParam String email) throws Exception {
        passwordResetService.sendResetLink(email);
        return ResponseEntity.ok("Password reset link sent to your email");
    }

    @PostMapping("/reset")
    public ResponseEntity<?> resetPassword(
            @RequestParam String token,
            @RequestParam String newPassword
    ) throws Exception {
        passwordResetService.resetPassword(token, newPassword);
        return ResponseEntity.ok("Password reset successful");
    }
}