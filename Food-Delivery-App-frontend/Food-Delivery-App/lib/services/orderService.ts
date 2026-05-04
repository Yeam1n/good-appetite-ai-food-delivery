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

export const createOrderAPI = async (data: {
  restaurantId: number;
  deliveryAddress: {
    fullName?: string;
    streetAddress: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  transactionId: string;
  paymentStatus: string;
}) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/order", {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
};