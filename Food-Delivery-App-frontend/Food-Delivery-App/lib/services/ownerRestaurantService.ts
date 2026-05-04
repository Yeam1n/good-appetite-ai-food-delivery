import { apiFetch } from "../api";
import { getToken } from "../storage";

export type RestaurantPayload = {
  name: string;
  description: string;
  cuisineType: string;
  openingHours: string;
  images: string[];
  registrationDate?: string;
  address: {
    fullName: string;
    streetAddress: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  contactInformation: {
    email: string;
    mobile: string;
    twitter?: string;
    instagram?: string;
  };
};

const RESTAURANT_BASE = "/api/admin/restaurants";

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const token = await getToken();

  if (!token) {
    throw new Error("Login token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const createOwnerRestaurant = async (payload: RestaurantPayload) => {
  const headers = await getAuthHeaders();

  return await apiFetch(RESTAURANT_BASE, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
};

export const getMyOwnerRestaurantAnyStatus = async () => {
  const headers = await getAuthHeaders();

  try {
    return await apiFetch(`${RESTAURANT_BASE}/user/all-status`, {
      method: "GET",
      headers,
    });
  } catch (error) {
    console.log("GET OWNER RESTAURANT ERROR:", error);
    return null;
  }
};

export const getMyApprovedOwnerRestaurant = async () => {
  const headers = await getAuthHeaders();

  try {
    return await apiFetch(`${RESTAURANT_BASE}/user`, {
      method: "GET",
      headers,
    });
  } catch (error) {
    console.log("GET APPROVED OWNER RESTAURANT ERROR:", error);
    return null;
  }
};

export const updateOwnerRestaurant = async (
  restaurantId: number | string,
  payload: RestaurantPayload
) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`${RESTAURANT_BASE}/${restaurantId}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(payload),
  });
};

export const updateOwnerRestaurantStatus = async (
  restaurantId: number | string
) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`${RESTAURANT_BASE}/${restaurantId}/status`, {
    method: "PUT",
    headers,
  });
};

export const deleteOwnerRestaurant = async (
  restaurantId: number | string
) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`${RESTAURANT_BASE}/${restaurantId}`, {
    method: "DELETE",
    headers,
  });
};