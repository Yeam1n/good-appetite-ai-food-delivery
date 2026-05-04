package com.zosh.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zosh.model.OrderMessage;

public interface OrderMessageRepository extends JpaRepository<OrderMessage, Long> {

    List<OrderMessage> findByRestaurantIdOrderByCreatedAtDesc(Long restaurantId);

    List<OrderMessage> findByOrderIdOrderByCreatedAtAsc(Long orderId);
}