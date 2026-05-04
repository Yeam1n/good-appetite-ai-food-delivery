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

export const getUserNotifications = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/notifications", {
    method: "GET",
    headers,
  });
};

export const getOwnerNotifications = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/owner/notifications", {
    method: "GET",
    headers,
  });
};