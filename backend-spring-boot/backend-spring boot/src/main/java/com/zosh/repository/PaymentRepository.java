package com.zosh.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.zosh.model.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

}
