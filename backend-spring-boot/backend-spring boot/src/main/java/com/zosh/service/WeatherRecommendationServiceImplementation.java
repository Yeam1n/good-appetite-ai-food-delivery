package com.zosh.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.zosh.model.Food;
import com.zosh.repository.FoodRepository;

@Service
public class WeatherRecommendationServiceImplementation implements WeatherRecommendationService {

    @Value("${weather.api.key}")
    private String weatherApiKey;

    @Value("${weather.api.base-url}")
    private String weatherApiUrl;

    @Value("${ai.api.base-url:http://127.0.0.1:5000/predict}")
    private String aiApiUrl;

    @Autowired
    private FoodRepository foodRepository;

    @Override
    public List<Food> getWeatherBasedRecommendations(double lat, double lon, int hour) throws Exception {
        try {
            String url = weatherApiUrl
                    + "?lat=" + lat
                    + "&lon=" + lon
                    + "&appid=" + weatherApiKey
                    + "&units=metric";

            RestTemplate restTemplate = new RestTemplate();
            String response = restTemplate.getForObject(url, String.class);

            JSONObject json = new JSONObject(response);

            double temp = json.getJSONObject("main").getDouble("temp");

            JSONArray weatherArray = json.getJSONArray("weather");
            String weatherCondition = weatherArray
                    .getJSONObject(0)
                    .getString("main")
                    .toLowerCase();

            List<String> keywords = buildRecommendationKeywords(weatherCondition, temp, hour);
            List<Food> matchedFoods = getFoodsFromKeywords(keywords);

            if (!matchedFoods.isEmpty()) {
                return matchedFoods;
            }

            return foodRepository.findTop6ByOrderByIdDesc();

        } catch (Exception e) {
            System.out.println("Weather API Error: " + e.getMessage());
            return foodRepository.findTop6ByOrderByIdDesc();
        }
    }

    @Override
    public Map<String, Object> getAIBasedRecommendations(Map<String, Object> payload) {
        try {
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(payload, headers);

            @SuppressWarnings("rawtypes")
            ResponseEntity<Map> response = restTemplate.postForEntity(aiApiUrl, requestEntity, Map.class);

            @SuppressWarnings("unchecked")
            Map<String, Object> body = response.getBody();

            if (body == null) {
                return buildFallbackAIResponse(payload);
            }

            List<String> normalizedTopFoods = new ArrayList<>();
            Object topFoodsObj = body.get("top_foods");

            if (topFoodsObj instanceof List<?> list) {
                for (Object item : list) {
                    if (item != null) {
                        normalizedTopFoods.add(String.valueOf(item));
                    }
                }
            }

            String primaryFood = body.get("primary_food") != null
                    ? String.valueOf(body.get("primary_food"))
                    : (!normalizedTopFoods.isEmpty() ? normalizedTopFoods.get(0) : "");

            Map<String, Object> normalizedContext = new LinkedHashMap<>();
            Object contextObj = body.get("context");

            if (contextObj instanceof Map<?, ?> ctx) {
                for (Map.Entry<?, ?> entry : ctx.entrySet()) {
                    normalizedContext.put(String.valueOf(entry.getKey()), entry.getValue());
                }
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("top_foods", normalizedTopFoods);
            result.put("primary_food", primaryFood);
            result.put("context", normalizedContext);

            return result;

        } catch (Exception e) {
            System.out.println("AI API Error: " + e.getMessage());
            return buildFallbackAIResponse(payload);
        }
    }

    private Map<String, Object> buildFallbackAIResponse(Map<String, Object> payload) {
        String weatherCondition = String.valueOf(payload.getOrDefault("weather", "Cloudy")).toLowerCase();
        double temperature = parseDouble(payload.get("temperature"), 28);
        int hour = resolveHourFromMealTime(String.valueOf(payload.getOrDefault("meal_time", "Lunch")));

        List<String> keywords = buildRecommendationKeywords(weatherCondition, temperature, hour);
        List<Food> matchedFoods = getFoodsFromKeywords(keywords);

        List<String> foodNames = new ArrayList<>();
        for (Food food : matchedFoods) {
            if (food.getName() != null && !food.getName().isBlank()) {
                foodNames.add(food.getName());
            }
        }

        if (foodNames.isEmpty()) {
            foodNames.add("Burger");
            foodNames.add("Pizza");
            foodNames.add("Shawarma");
        }

        Map<String, Object> context = new LinkedHashMap<>();
        context.put("weather", payload.getOrDefault("weather", "Cloudy"));
        context.put("meal_time", payload.getOrDefault("meal_time", "Lunch"));
        context.put("temperature", payload.getOrDefault("temperature", 28));
        context.put("budget", payload.getOrDefault("budget", 300));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("top_foods", foodNames);
        result.put("primary_food", foodNames.get(0));
        result.put("context", context);

        return result;
    }

    private int resolveHourFromMealTime(String mealTime) {
        String value = mealTime == null ? "" : mealTime.toLowerCase();

        if (value.contains("breakfast")) return 8;
        if (value.contains("lunch")) return 13;
        if (value.contains("snack")) return 17;
        if (value.contains("dinner")) return 20;

        return 13;
    }

    private double parseDouble(Object value, double fallback) {
        try {
            if (value == null) return fallback;
            return Double.parseDouble(String.valueOf(value));
        } catch (Exception e) {
            return fallback;
        }
    }

    private List<String> buildRecommendationKeywords(String weatherCondition, double temp, int hour) {
        Set<String> keywordSet = new LinkedHashSet<>();

        boolean rainy = weatherCondition.contains("rain")
                || weatherCondition.contains("drizzle")
                || weatherCondition.contains("thunderstorm");

        boolean hot = temp > 32;
        boolean cold = temp < 20;

        if (rainy) {
            if (hour >= 6 && hour < 12) {
                keywordSet.add("tea");
                keywordSet.add("coffee");
                keywordSet.add("paratha");
                keywordSet.add("snack");
            } else if (hour >= 12 && hour < 18) {
                keywordSet.add("khichuri");
                keywordSet.add("khichdi");
                keywordSet.add("fried");
                keywordSet.add("chicken");
            } else {
                keywordSet.add("soup");
                keywordSet.add("noodles");
                keywordSet.add("tea");
                keywordSet.add("pizza");
            }
        } else if (hot) {
            if (hour >= 6 && hour < 12) {
                keywordSet.add("juice");
                keywordSet.add("lassi");
                keywordSet.add("fruit");
                keywordSet.add("cold");
            } else if (hour >= 12 && hour < 18) {
                keywordSet.add("juice");
                keywordSet.add("lassi");
                keywordSet.add("mocktail");
                keywordSet.add("ice");
            } else {
                keywordSet.add("cold");
                keywordSet.add("ice");
                keywordSet.add("juice");
                keywordSet.add("pizza");
            }
        } else if (cold) {
            if (hour >= 6 && hour < 12) {
                keywordSet.add("coffee");
                keywordSet.add("tea");
                keywordSet.add("paratha");
                keywordSet.add("breakfast");
            } else if (hour >= 12 && hour < 18) {
                keywordSet.add("biryani");
                keywordSet.add("rice");
                keywordSet.add("curry");
                keywordSet.add("grill");
            } else {
                keywordSet.add("soup");
                keywordSet.add("coffee");
                keywordSet.add("noodles");
                keywordSet.add("burger");
            }
        } else {
            if (hour >= 6 && hour < 11) {
                keywordSet.add("breakfast");
                keywordSet.add("tea");
                keywordSet.add("paratha");
                keywordSet.add("sandwich");
            } else if (hour >= 11 && hour < 16) {
                keywordSet.add("biryani");
                keywordSet.add("rice");
                keywordSet.add("curry");
                keywordSet.add("burger");
            } else if (hour >= 16 && hour < 20) {
                keywordSet.add("burger");
                keywordSet.add("pizza");
                keywordSet.add("snack");
                keywordSet.add("roll");
            } else {
                keywordSet.add("pizza");
                keywordSet.add("burger");
                keywordSet.add("noodles");
                keywordSet.add("fried");
            }
        }

        return new ArrayList<>(keywordSet);
    }

    private List<Food> getFoodsFromKeywords(List<String> keywords) {
        List<Food> result = new ArrayList<>();
        Set<Long> seenIds = new LinkedHashSet<>();

        for (int i = 0; i < keywords.size(); i += 4) {
            String k1 = keywords.size() > i ? keywords.get(i) : "";
            String k2 = keywords.size() > i + 1 ? keywords.get(i + 1) : "";
            String k3 = keywords.size() > i + 2 ? keywords.get(i + 2) : "";
            String k4 = keywords.size() > i + 3 ? keywords.get(i + 3) : "";

            List<Food> foods = foodRepository.findRecommendedFoods(k1, k2, k3, k4);

            for (Food food : foods) {
                if (food.getId() != null && !seenIds.contains(food.getId())) {
                    seenIds.add(food.getId());
                    result.add(food);
                }

                if (result.size() == 6) {
                    return result;
                }
            }
        }

        return result;
    }
}