import { apiFetch } from "../api";
import { getToken, deleteToken } from "../storage";

const getAuthHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("Super admin token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const getPendingRestaurants = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/super-admin/pending-restaurants", {
    method: "GET",
    headers,
  });
};

export const getApprovedRestaurants = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/super-admin/approved-restaurants", {
    method: "GET",
    headers,
  });
};

export const getRejectedRestaurants = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/super-admin/rejected-restaurants", {
    method: "GET",
    headers,
  });
};

export const getAdminStats = async () => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/super-admin/stats", {
    method: "GET",
    headers,
  });
};

export const approveRestaurantByAdmin = async (id: number | string) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`/api/super-admin/restaurants/${id}/approve`, {
    method: "PUT",
    headers,
  });
};

export const rejectRestaurantByAdmin = async (id: number | string) => {
  const headers = await getAuthHeaders();

  return await apiFetch(`/api/super-admin/restaurants/${id}/reject`, {
    method: "PUT",
    headers,
  });
};

export const logoutSuperAdmin = async () => {
  await deleteToken();
};