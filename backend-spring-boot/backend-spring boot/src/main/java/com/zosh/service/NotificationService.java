package com.zosh.service;

import java.util.List;

import com.zosh.model.Notification;
import com.zosh.model.Order;
import com.zosh.model.Restaurant;
import com.zosh.model.User;

public interface NotificationService {

    Notification sendOrderStatusNotification(Order order);

    Notification sendRestaurantNotification(Restaurant restaurant, String message);

    Notification sendPromotionalNotification(User user, String message);

    Notification sendReviewNotification(User user, Restaurant restaurant, String message);

    List<Notification> findUsersNotification(Long userId);
}