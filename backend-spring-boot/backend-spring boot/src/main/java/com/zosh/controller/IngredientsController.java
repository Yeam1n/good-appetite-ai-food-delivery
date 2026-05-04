package com.zosh.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.IngredientCategory;
import com.zosh.model.IngredientsItem;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.request.CreateIngredientCategoryRequest;
import com.zosh.request.CreateIngredientRequest;
import com.zosh.service.IngredientsService;
import com.zosh.service.RestaurantService;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/admin/ingredients")
public class IngredientsController {

    @Autowired
    private IngredientsService ingredientService;

    @Autowired
    private UserService userService;

    @Autowired
    private RestaurantService restaurantService;

    @PostMapping("/category")
    public ResponseEntity<IngredientCategory> createIngredientCategory(
            @RequestBody CreateIngredientCategoryRequest req,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        if (!restaurant.getId().equals(req.getRestaurantId())) {
            throw new RestaurantException("You are not allowed to manage this restaurant");
        }

        IngredientCategory items = ingredientService.createIngredientsCategory(
                req.getName(),
                req.getRestaurantId()
        );

        return new ResponseEntity<>(items, HttpStatus.OK);
    }

    @PostMapping()
    public ResponseEntity<IngredientsItem> createIngredient(
            @RequestBody CreateIngredientRequest req,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        if (!restaurant.getId().equals(req.getRestaurantId())) {
            throw new RestaurantException("You are not allowed to manage this restaurant");
        }

        IngredientsItem item = ingredientService.createIngredientsItem(
                req.getRestaurantId(),
                req.getName(),
                req.getIngredientCategoryId()
        );

        return new ResponseEntity<>(item, HttpStatus.OK);
    }

    @PutMapping("/{id}/stoke")
    public ResponseEntity<IngredientsItem> updateStoke(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        // approved check only
        restaurantService.getApprovedRestaurantByUserId(user.getId());

        IngredientsItem item = ingredientService.updateStoke(id);
        return new ResponseEntity<>(item, HttpStatus.OK);
    }

    @GetMapping("/restaurant/{id}")
    public ResponseEntity<List<IngredientsItem>> restaurantsIngredient(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        if (!restaurant.getId().equals(id)) {
            throw new RestaurantException("You are not allowed to view this restaurant ingredients");
        }

        List<IngredientsItem> items = ingredientService.findRestaurantsIngredients(id);
        return new ResponseEntity<>(items, HttpStatus.OK);
    }

    @GetMapping("/restaurant/{id}/category")
    public ResponseEntity<List<IngredientCategory>> restaurantsIngredientCategory(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Restaurant restaurant = restaurantService.getApprovedRestaurantByUserId(user.getId());

        if (!restaurant.getId().equals(id)) {
            throw new RestaurantException("You are not allowed to view this restaurant categories");
        }

        List<IngredientCategory> items = ingredientService.findIngredientsCategoryByRestaurantId(id);
        return new ResponseEntity<>(items, HttpStatus.OK);
    }
}