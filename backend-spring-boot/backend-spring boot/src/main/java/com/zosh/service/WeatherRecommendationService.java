package com.zosh.service;

import java.util.List;
import java.util.Map;

import com.zosh.model.Food;

public interface WeatherRecommendationService {
    List<Food> getWeatherBasedRecommendations(double lat, double lon, int hour) throws Exception;

    Map<String, Object> getAIBasedRecommendations(Map<String, Object> payload);
}