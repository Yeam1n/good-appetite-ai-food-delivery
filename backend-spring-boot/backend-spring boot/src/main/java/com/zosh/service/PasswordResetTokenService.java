package com.zosh.service;

import java.util.Optional;

import com.zosh.model.PasswordResetToken;

public interface PasswordResetTokenService {

	Optional<PasswordResetToken> findByToken(String token);

	void delete(PasswordResetToken resetToken);
}