import { apiFetch } from "../api";
import { getRestaurants } from "./restaurantService";

export const searchRestaurantsAPI = async (keyword: string) => {
  const text = keyword.trim();

  if (!text) return [];

  return await apiFetch(
    `/api/restaurants/search?keyword=${encodeURIComponent(text)}`,
    {
      method: "GET",
    }
  );
};

// NOTE:
// backend এ public food search endpoint আলাদা নেই.
// তোমার existing controller অনুযায়ী এই endpoint try করছি.
// যদি backend security এ block করে, catch হয়ে [] return করবে.
export const searchFoodsAPI = async (name: string) => {
  const text = name.trim();

  if (!text) return [];

  try {
    return await apiFetch(
      `/api/admin/food/search?name=${encodeURIComponent(text)}`,
      {
        method: "GET",
      }
    );
  } catch (error) {
    console.log("FOOD SEARCH API ERROR:", error);
    return [];
  }
};

export const getAllRestaurantsAPI = async () => {
  return await getRestaurants();
};