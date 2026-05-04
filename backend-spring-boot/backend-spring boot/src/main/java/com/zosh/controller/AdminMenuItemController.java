package com.zosh.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.FoodException;
import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Food;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.request.CreateFoodRequest;
import com.zosh.service.FoodService;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/admin/food")
public class AdminMenuItemController {

    @Autowired
    private FoodService menuItemService;

    @Autowired
    private UserService userService;

    @Autowired
    private RestaurantService restaurantService;

    @PostMapping()
    public ResponseEntity<Food> createItem(
            @RequestBody CreateFoodRequest item,
            @RequestHeader("Authorization") String jwt)
            throws FoodException, UserException, RestaurantException {

        User user = userService.findUserProfileByJwt(jwt);

        // owner must have approved restaurant
        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        // extra safety: request restaurant id must match owner's restaurant
        if (!restaurant.getId().equals(item.getRestaurantId())) {
            throw new RestaurantException("You are not allowed to manage this restaurant");
        }

        Food menuItem = menuItemService.createFood(item, item.getCategory(), restaurant);
        return ResponseEntity.ok(menuItem);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteItem(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt)
            throws UserException, FoodException, RestaurantException {

        User user = userService.findUserProfileByJwt(jwt);

        // owner must have approved restaurant
        restaurantService.getApprovedRestaurantByUserId(user.getId());

        menuItemService.deleteFood(id);
        return ResponseEntity.ok("Menu item deleted");
    }

    @GetMapping("/search")
    public ResponseEntity<List<Food>> getMenuItemByName(@RequestParam String name) {
        List<Food> menuItem = menuItemService.searchFood(name);
        return ResponseEntity.ok(menuItem);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Food> updateAvailabilityStatus(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt)
            throws FoodException, UserException, RestaurantException {

        User user = userService.findUserProfileByJwt(jwt);

        // owner must have approved restaurant
        restaurantService.getApprovedRestaurantByUserId(user.getId());

        Food menuItems = menuItemService.updateAvailibilityStatus(id);
        return ResponseEntity.ok(menuItems);
    }
}