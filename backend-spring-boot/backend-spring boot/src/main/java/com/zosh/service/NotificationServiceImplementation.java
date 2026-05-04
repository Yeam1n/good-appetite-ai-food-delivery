package com.zosh.service;

import java.util.Date;
import java.util.List;

import org.springframework.stereotype.Service;

import com.zosh.model.Notification;
import com.zosh.model.Order;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.repository.NotificationRepository;

@Service
public class NotificationServiceImplementation implements NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationServiceImplementation(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Override
    public Notification sendOrderStatusNotification(Order order) {
        Notification notification = new Notification();
        notification.setMessage("Your order is " + order.getOrderStatus() + ". Order ID is - " + order.getId());
        notification.setCustomer(order.getCustomer());
        notification.setRestaurant(order.getRestaurant());
        notification.setSentAt(new Date());
        notification.setReadStatus(false);

        return notificationRepository.save(notification);
    }

    @Override
    public Notification sendRestaurantNotification(Restaurant restaurant, String message) {
        Notification notification = new Notification();
        notification.setMessage(message);
        notification.setRestaurant(restaurant);
        notification.setSentAt(new Date());
        notification.setReadStatus(false);

        return notificationRepository.save(notification);
    }

    @Override
    public Notification sendPromotionalNotification(User user, String message) {
        Notification notification = new Notification();
        notification.setMessage(message);
        notification.setCustomer(user);
        notification.setSentAt(new Date());
        notification.setReadStatus(false);

        return notificationRepository.save(notification);
    }

    @Override
    public Notification sendReviewNotification(User user, Restaurant restaurant, String message) {
        Notification notification = new Notification();
        notification.setMessage(message);
        notification.setCustomer(user);
        notification.setRestaurant(restaurant);
        notification.setSentAt(new Date());
        notification.setReadStatus(false);

        return notificationRepository.save(notification);
    }

    @Override
    public List<Notification> findUsersNotification(Long userId) {
        return notificationRepository.findByCustomerId(userId);
    }
}