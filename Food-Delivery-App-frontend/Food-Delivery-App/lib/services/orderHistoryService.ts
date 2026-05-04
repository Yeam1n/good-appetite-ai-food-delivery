import { apiFetch } from "../api";
import { getToken } from "../storage";

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("No token found");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getUserOrders = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/order/user", {
    method: "GET",
    headers,
  });
};