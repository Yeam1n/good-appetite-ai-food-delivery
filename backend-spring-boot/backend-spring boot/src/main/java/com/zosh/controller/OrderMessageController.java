package com.zosh.controller;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.OrderException;
import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Order;
import com.zosh.model.OrderMessage;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.repository.OrderMessageRepository;
import com.zosh.request.CreateOrderMessageRequest;
import com.zosh.service.OrderService;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/messages")
public class OrderMessageController {

    @Autowired
    private OrderMessageRepository orderMessageRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private OrderService orderService;

    @GetMapping("/owner")
    public ResponseEntity<List<Map<String, Object>>> getOwnerMessages(
            @RequestHeader("Authorization") String jwt)
            throws UserException, RestaurantException {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getRestaurantsByUserId(user.getId());

        List<OrderMessage> messages = orderMessageRepository
                .findByRestaurantIdOrderByCreatedAtDesc(restaurant.getId());

        List<Map<String, Object>> response = messages.stream().map(msg -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", msg.getId());
            map.put("orderId", msg.getOrder() != null ? msg.getOrder().getId() : null);
            map.put("customerName", msg.getSender() != null ? msg.getSender().getFullName() : "Customer");
            map.put("message", msg.getMessage());
            map.put("senderRole", msg.getSenderRole());
            map.put("time", msg.getCreatedAt());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<Map<String, Object>>> getOrderMessages(
            @PathVariable Long orderId,
            @RequestHeader("Authorization") String jwt)
            throws UserException, OrderException {

        userService.findUserProfileByJwt(jwt);

        List<OrderMessage> messages = orderMessageRepository.findByOrderIdOrderByCreatedAtAsc(orderId);

        List<Map<String, Object>> response = messages.stream().map(msg -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", msg.getId());
            map.put("text", msg.getMessage());
            map.put("sender", "OWNER".equalsIgnoreCase(msg.getSenderRole()) ? "courier" : "me");
            map.put("time", msg.getCreatedAt());
            map.put("senderRole", msg.getSenderRole());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/order")
    public ResponseEntity<Map<String, Object>> sendOrderMessage(
            @RequestBody CreateOrderMessageRequest req,
            @RequestHeader("Authorization") String jwt)
            throws UserException, OrderException, RestaurantException {

        User user = userService.findUserProfileByJwt(jwt);
        Order order = orderService.findOrderById(req.getOrderId());

        OrderMessage message = new OrderMessage();
        message.setOrder(order);
        message.setRestaurant(order.getRestaurant());
        message.setSender(user);
        message.setSenderRole(
                order.getRestaurant() != null
                        && order.getRestaurant().getOwner() != null
                        && order.getRestaurant().getOwner().getId().equals(user.getId())
                        ? "OWNER"
                        : "CUSTOMER");
        message.setMessage(req.getMessage());
        message.setCreatedAt(new Date());

        OrderMessage saved = orderMessageRepository.save(message);

        Map<String, Object> response = new HashMap<>();
        response.put("id", saved.getId());
        response.put("text", saved.getMessage());
        response.put("sender", "OWNER".equalsIgnoreCase(saved.getSenderRole()) ? "courier" : "me");
        response.put("time", saved.getCreatedAt());
        response.put("senderRole", saved.getSenderRole());

        return ResponseEntity.ok(response);
    }
}