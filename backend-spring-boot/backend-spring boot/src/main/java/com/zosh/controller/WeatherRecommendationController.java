package com.zosh.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.model.Food;
import com.zosh.service.WeatherRecommendationService;

@RestController
@RequestMapping("/api/weather")
public class WeatherRecommendationController {

    @Autowired
    private WeatherRecommendationService weatherRecommendationService;

    @GetMapping("/recommend")
    public List<Food> recommendFood(
            @RequestParam double lat,
            @RequestParam double lon,
            @RequestParam(required = false) Integer hour) throws Exception {

        int currentHour = (hour != null) ? hour : java.time.LocalTime.now().getHour();
        return weatherRecommendationService.getWeatherBasedRecommendations(lat, lon, currentHour);
    }

    @PostMapping("/ai-recommend")
    public ResponseEntity<Map<String, Object>> getAiRecommendation(
            @RequestBody Map<String, Object> payload) {

        return ResponseEntity.ok(
                weatherRecommendationService.getAIBasedRecommendations(payload)
        );
    }
}