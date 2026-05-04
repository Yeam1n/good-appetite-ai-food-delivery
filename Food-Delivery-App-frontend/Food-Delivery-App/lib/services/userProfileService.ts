import { apiFetch } from "../api";
import { getToken } from "../storage";

export type BackendProfileResponse = {
  id?: number;
  fullName?: string;
  email?: string;
  phone?: string;
  bio?: string;
  profileImageUrl?: string;
  address?: string;
  city?: string;
  postalCode?: string;
};

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const token = await getToken();

  if (!token) {
    throw new Error("Login token not found");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getMyProfile = async (): Promise<BackendProfileResponse> => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/users/profile", {
    method: "GET",
    headers,
  });
};

export const updateMyProfile = async (payload: {
  fullName: string;
  phone: string;
  bio: string;
  profileImageUrl: string;
  address: string;
  city: string;
  postalCode: string;
}) => {
  const headers = await getAuthHeaders();

  return await apiFetch("/api/users/profile", {
    method: "PUT",
    headers,
    body: JSON.stringify(payload),
  });
};