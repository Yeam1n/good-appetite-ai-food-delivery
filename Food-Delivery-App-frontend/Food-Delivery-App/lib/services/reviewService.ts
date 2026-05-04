import { apiFetch } from "../api";
import { getToken } from "../storage";

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) throw new Error("No token found");

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

//  Create Review
export const createReview = async ({
  restaurantId,
  foodId,
  rating,
  comment,
}: {
  restaurantId: number;
  foodId: number;
  rating: number;
  comment: string;
}) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/reviews", {
    method: "POST",
    headers,
    body: JSON.stringify({
      restaurantId,
      foodId,
      rating,
      comment,
    }),
  });
};

//  Get Restaurant Reviews
export const getRestaurantReviews = async (restaurantId: number) => {
  return await apiFetch(`/api/reviews/restaurant/${restaurantId}`, {
    method: "GET",
  });
};