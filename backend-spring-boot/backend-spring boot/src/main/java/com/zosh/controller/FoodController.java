package com.zosh.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.FoodException;
import com.zosh.model.Food;
import com.zosh.service.FoodService;

@RestController
@RequestMapping("/api/food")
public class FoodController {

    @Autowired
    private FoodService foodService;

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Food>> getRestaurantFoods(
            @PathVariable Long restaurantId,
            @RequestParam(required = false, defaultValue = "false") boolean vegetarian,
            @RequestParam(required = false, defaultValue = "false") boolean nonveg,
            @RequestParam(required = false, defaultValue = "false") boolean seasonal,
            @RequestParam(required = false) String category
    ) throws FoodException {

        List<Food> foods = foodService.getRestaurantsFood(
                restaurantId,
                vegetarian,
                nonveg,
                seasonal,
                category
        );

        return ResponseEntity.ok(foods);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Food> getFoodById(@PathVariable Long id) throws FoodException {
        Food food = foodService.findFoodById(id);
        return ResponseEntity.ok(food);
    }
}