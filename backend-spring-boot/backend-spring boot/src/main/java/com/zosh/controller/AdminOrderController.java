package com.zosh.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.OrderException;
import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Order;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.service.OrderService;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/admin")
public class AdminOrderController {

	@Autowired
	private OrderService orderService;

	@Autowired
	private UserService userService;

	@Autowired
	private RestaurantService restaurantService;

	@DeleteMapping("/order/{orderId}")
	public ResponseEntity<String> deleteOrder(
			@PathVariable Long orderId,
			@RequestHeader("Authorization") String jwt
	) throws OrderException, UserException, RestaurantException {

		User user = userService.findUserProfileByJwt(jwt);
		restaurantService.getApprovedRestaurantByUserId(user.getId());

		orderService.cancelOrder(orderId);
		return ResponseEntity.ok("Order deleted with id " + orderId);
	}

	@GetMapping("/order/restaurant")
	public ResponseEntity<List<Order>> getAllRestaurantOrders(
			@RequestHeader("Authorization") String jwt,
			@RequestParam(required = false) String order_status
	) throws OrderException, RestaurantException, UserException {

		User user = userService.findUserProfileByJwt(jwt);
		Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

		List<Order> orders = orderService.getOrdersOfRestaurant(
				restaurant.getId(),
				order_status
		);

		return ResponseEntity.ok(orders);
	}

	@PutMapping("/orders/{orderId}/{orderStatus}")
	public ResponseEntity<Order> updateOrders(
			@PathVariable Long orderId,
			@PathVariable String orderStatus,
			@RequestHeader("Authorization") String jwt
	) throws OrderException, RestaurantException, UserException {

		User user = userService.findUserProfileByJwt(jwt);
		restaurantService.getApprovedRestaurantByUserId(user.getId());

		Order order = orderService.updateOrder(orderId, orderStatus);
		return ResponseEntity.ok(order);
	}
}