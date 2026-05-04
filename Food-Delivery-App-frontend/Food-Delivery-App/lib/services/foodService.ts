import { apiFetch } from "../api";
import { getToken } from "../storage";

type CreateFoodPayload = {
  restaurantId: string | number;
  name: string;
  description: string;
  price: number;
  category: {
    name: string;
  };
  images: string[];
  ingredients: Array<{
    name: string;
  }>;
  vegetarian?: boolean;
  seasonal?: boolean;
};

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("Login token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const createFoodItem = async (payload: CreateFoodPayload) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/admin/food", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
};

export const getFoodsByRestaurantId = async (
  restaurantId: string | number,
  options?: {
    vegetarian?: boolean;
    seasonal?: boolean;
    nonveg?: boolean;
    foodCategory?: string;
  }
) => {
  const vegetarian = options?.vegetarian ?? false;
  const seasonal = options?.seasonal ?? false;
  const nonveg = options?.nonveg ?? false;
  const foodCategory = options?.foodCategory ?? "";

  const query =
    `/api/food/restaurant/${restaurantId}` +
    `?vegetarian=${vegetarian}` +
    `&seasonal=${seasonal}` +
    `&nonveg=${nonveg}` +
    `&food_category=${encodeURIComponent(foodCategory)}`;

  return await apiFetch(query, {
    method: "GET",
  });
};

export const getFoodById = async (id: string | number) => {
  return await apiFetch(`/api/food/${id}`, {
    method: "GET",
  });
};