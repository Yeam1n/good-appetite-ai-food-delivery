import { apiFetch } from "../api";
import { getToken } from "../storage";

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

export const getOwnerRestaurantAnyStatus = async () => {
  const headers = await getAuthHeaders();

  try {
    return await apiFetch("/api/admin/restaurants/user/all-status", {
      method: "GET",
      headers,
    });
  } catch (error: any) {
    // owner has no restaurant yet → backend may throw error
    if (error?.message?.includes("Restaurant not found")) {
      return null;
    }

    throw error;
  }
};