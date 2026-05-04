package com.zosh.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Notification;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.repository.NotificationRepository;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api")
public class NotificationController {

	@Autowired
	private NotificationRepository notificationRepository;

	@Autowired
	private UserService userService;

	@Autowired
	private RestaurantService restaurantService;

	@GetMapping("/notifications")
	public ResponseEntity<List<Notification>> findUsersNotification(
			@RequestHeader("Authorization") String jwt) throws UserException {

		User user = userService.findUserProfileByJwt(jwt);
		List<Notification> notifications = notificationRepository.findByCustomerId(user.getId());

		return new ResponseEntity<>(notifications, HttpStatus.OK);
	}

	@GetMapping("/owner/notifications")
	public ResponseEntity<List<Notification>> findOwnerRestaurantNotifications(
			@RequestHeader("Authorization") String jwt)
			throws UserException, RestaurantException {

		User user = userService.findUserProfileByJwt(jwt);
		Restaurant restaurant = restaurantService.getRestaurantsByUserId(user.getId());

		List<Notification> notifications = notificationRepository.findByRestaurantId(restaurant.getId());

		return new ResponseEntity<>(notifications, HttpStatus.OK);
	}
}