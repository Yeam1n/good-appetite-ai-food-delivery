import { apiFetch } from "../api";
import { getToken } from "../storage";

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("No token found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const getOwnerMessages = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/messages/owner", {
    method: "GET",
    headers,
  });
};

export const getOrderMessages = async (orderId: number | string) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`/api/messages/order/${orderId}`, {
    method: "GET",
    headers,
  });
};

export const sendOrderMessage = async (
  orderId: number | string,
  message: string
) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/messages/order", {
    method: "POST",
    headers,
    body: JSON.stringify({
      orderId,
      message,
    }),
  });
};