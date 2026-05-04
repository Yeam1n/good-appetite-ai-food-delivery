import { apiFetch } from "../api";
import { getToken } from "../storage";

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("No token found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json", // ⭐ FIX
  };
};

export const addToCartAPI = async (data: {
  menuItemId: number;
  quantity: number;
  ingredients?: string[];
  specialInstructions?: string;
}) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/cart/items", {
    method: "POST",
    headers, // এখন headers এ JSON আছে
    body: JSON.stringify(data),
  });
};

export const getCart = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/cart", {
    method: "GET",
    headers,
  });
};

export const updateCartQty = async (data: {
  cartItemId: number;
  quantity: number;
}) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/cart/items/quantity", {
    method: "PUT",
    headers,
    body: JSON.stringify(data),
  });
};

export const removeCartItem = async (id: number) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`/api/cart/items/${id}`, {
    method: "DELETE",
    headers,
  });
};