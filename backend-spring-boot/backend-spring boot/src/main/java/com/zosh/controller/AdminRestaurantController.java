package com.zosh.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.request.CreateRestaurantRequest;
import com.zosh.response.ApiResponse;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/admin/restaurants")
public class AdminRestaurantController {

    @Autowired
    private RestaurantService restaurantService;

    @Autowired
    private UserService userService;

    @PostMapping()
    public ResponseEntity<Restaurant> createRestaurant(
            @RequestBody CreateRestaurantRequest req,
            @RequestHeader("Authorization") String jwt) throws UserException {

        User user = userService.findUserProfileByJwt(jwt);

        Restaurant restaurant = restaurantService.createRestaurant(req, user);
        return ResponseEntity.ok(restaurant);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Restaurant> updateRestaurant(
            @PathVariable Long id,
            @RequestBody CreateRestaurantRequest req,
            @RequestHeader("Authorization") String jwt) throws RestaurantException, UserException {

        User user = userService.findUserProfileByJwt(jwt);

        restaurantService.getApprovedRestaurantByUserId(user.getId());

        Restaurant restaurant = restaurantService.updateRestaurant(id, req);
        return ResponseEntity.ok(restaurant);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteRestaurantById(
            @PathVariable("id") Long restaurantId,
            @RequestHeader("Authorization") String jwt) throws RestaurantException, UserException {

        User user = userService.findUserProfileByJwt(jwt);

        restaurantService.getApprovedRestaurantByUserId(user.getId());

        restaurantService.deleteRestaurant(restaurantId);

        ApiResponse res = new ApiResponse("Restaurant Deleted with id Successfully", true);
        return ResponseEntity.ok(res);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Restaurant> updateRestaurantStatus(
            @RequestHeader("Authorization") String jwt,
            @PathVariable Long id) throws RestaurantException, UserException {

        User user = userService.findUserProfileByJwt(jwt);

        restaurantService.getApprovedRestaurantByUserId(user.getId());

        Restaurant restaurant = restaurantService.updateRestaurantStatus(id);
        return ResponseEntity.ok(restaurant);
    }

    @GetMapping("/user")
    public ResponseEntity<Restaurant> findRestaurantByUserId(
            @RequestHeader("Authorization") String jwt) throws RestaurantException, UserException {

        User user = userService.findUserProfileByJwt(jwt);

        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        return ResponseEntity.ok(restaurant);
    }

    @GetMapping("/user/all-status")
    public ResponseEntity<Restaurant> findAnyRestaurantByUserId(
            @RequestHeader("Authorization") String jwt) throws RestaurantException, UserException {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getRestaurantsByUserId(user.getId());

        return ResponseEntity.ok(restaurant);
    }
}