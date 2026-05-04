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

export const getOwnerRestaurantOrders = async (status?: string) => {
  const headers = await getAuthHeaders();

  const query = status
    ? `/api/admin/order/restaurant?order_status=${encodeURIComponent(status)}`
    : "/api/admin/order/restaurant";

  return await apiFetch(query, {
    method: "GET",
    headers,
  });
};

export const updateOwnerOrderStatus = async (
  orderId: number | string,
  orderStatus: string
) => {
  const headers = await getAuthHeaders();

  return await apiFetch(
    `/api/admin/orders/${orderId}/${encodeURIComponent(orderStatus)}`,
    {
      method: "PUT",
      headers,
    }
  );
};