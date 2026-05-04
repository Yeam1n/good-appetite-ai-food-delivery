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

const mapStatusToBackend = (status: string) => {
  if (status === "accepted") return "ACCEPTED";
  if (status === "hold") return "HOLD";
  if (status === "on_the_way") return "OUT_FOR_DELIVERY";
  if (status === "delivered") return "DELIVERED";
  if (status === "cancelled") return "CANCELLED";
  return "PENDING";
};

export const getRestaurantOrdersAPI = async (orderStatus?: string) => {
  const headers = await getAuthHeaders();

  const query = orderStatus
    ? `/api/admin/order/restaurant?order_status=${encodeURIComponent(orderStatus)}`
    : "/api/admin/order/restaurant";

  return await apiFetch(query, {
    method: "GET",
    headers,
  });
};

export const updateRestaurantOrderStatusAPI = async (
  orderId: number | string,
  orderStatus: string
) => {
  const headers = await getAuthHeaders();
  const backendStatus = mapStatusToBackend(orderStatus);

  return await apiFetch(`/api/admin/orders/${orderId}/${backendStatus}`, {
    method: "PUT",
    headers,
  });
};

export const deleteRestaurantOrderAPI = async (orderId: number | string) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`/api/admin/order/${orderId}`, {
    method: "DELETE",
    headers,
  });
};