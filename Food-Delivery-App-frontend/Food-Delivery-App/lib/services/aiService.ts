import { apiFetch } from "../api";

export type AIRecommendationPayload = {
  weather: string;
  temperature: number;
  meal_time: string;
  budget: number;
  spicy: number;
  sweet: number;
  humidity: number;
  rain_mm: number;
  estimated_delivery_time_min: number;
  avg_previous_rating: number;
};

export type AIRecommendationResponse = {
  top_foods: string[];
  primary_food: string;
  context?: {
    weather?: string;
    meal_time?: string;
    temperature?: number;
    budget?: number;
  };
};

export const getAIFoodRecommendations = async (
  payload: AIRecommendationPayload
): Promise<AIRecommendationResponse> => {
  const data = await apiFetch("/api/weather/ai-recommend", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return {
    top_foods: Array.isArray(data?.top_foods) ? data.top_foods : [],
    primary_food: data?.primary_food || "",
    context: data?.context || {},
  };
};