package com.zosh.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zosh.model.ForgotPasswordCode;

public interface ForgotPasswordCodeRepository extends JpaRepository<ForgotPasswordCode, Long> {

    Optional<ForgotPasswordCode> findTopByEmailAndCodeAndUsedFalseOrderByIdDesc(String email, String code);
}