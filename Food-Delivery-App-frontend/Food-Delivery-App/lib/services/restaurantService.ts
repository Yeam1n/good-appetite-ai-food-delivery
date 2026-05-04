import { apiFetch } from "../api";

export const getRestaurants = async () => {
  return await apiFetch("/api/restaurants", {
    method: "GET",
  });
};

export const getRestaurantById = async (id: string | number) => {
  return await apiFetch(`/api/restaurants/${id}`, {
    method: "GET",
  });
};