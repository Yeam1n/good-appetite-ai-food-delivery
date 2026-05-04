package com.zosh.service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.zosh.model.ForgotPasswordCode;
import com.zosh.model.User;
import com.zosh.repository.ForgotPasswordCodeRepository;
import com.zosh.repository.UserRepository;

@Service
public class ForgotPasswordServiceImplementation implements ForgotPasswordService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ForgotPasswordCodeRepository forgotPasswordCodeRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String generateCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }

    @Override
    public void sendCode(String email) throws Exception {
        Optional<User> optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            throw new Exception("User not found with this email");
        }

        String code = generateCode();

        ForgotPasswordCode forgotCode = new ForgotPasswordCode();
        forgotCode.setEmail(email);
        forgotCode.setCode(code);
        forgotCode.setUsed(false);
        forgotCode.setExpiryTime(LocalDateTime.now().plusMinutes(10));

        forgotPasswordCodeRepository.save(forgotCode);

        emailService.sendVerificationEmail(email, code);
    }

    @Override
    public void verifyCode(String email, String code) throws Exception {
        Optional<ForgotPasswordCode> optionalCode =
                forgotPasswordCodeRepository.findTopByEmailAndCodeAndUsedFalseOrderByIdDesc(email, code);

        if (optionalCode.isEmpty()) {
            throw new Exception("Invalid verification code");
        }

        ForgotPasswordCode forgotCode = optionalCode.get();

        if (forgotCode.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Verification code expired");
        }
    }

    @Override
    public void resetPassword(String email, String code, String newPassword) throws Exception {
        Optional<User> optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            throw new Exception("User not found");
        }

        Optional<ForgotPasswordCode> optionalCode =
                forgotPasswordCodeRepository.findTopByEmailAndCodeAndUsedFalseOrderByIdDesc(email, code);

        if (optionalCode.isEmpty()) {
            throw new Exception("Invalid verification code");
        }

        ForgotPasswordCode forgotCode = optionalCode.get();

        if (forgotCode.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new Exception("Verification code expired");
        }

        User user = optionalUser.get();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        forgotCode.setUsed(true);
        forgotPasswordCodeRepository.save(forgotCode);
    }
}