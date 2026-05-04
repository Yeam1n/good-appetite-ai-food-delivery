import { apiFetch } from "../api";

export const registerUser = async (data: any) => {
  return await apiFetch("/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const loginUser = async (data: any) => {
  return await apiFetch("/auth/signin", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const verifyEmail = async (email: string, code: string) => {
  return await apiFetch(
    `/auth/verify-email?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`,
    {
      method: "POST",
    }
  );
};

export const requestPasswordReset = async (email: string) => {
  return await apiFetch(
    `/auth/reset-password-request?email=${encodeURIComponent(email)}`,
    {
      method: "POST",
    }
  );
};

export const resetPassword = async (data: {
  email: string;
  code: string;
  password: string;
}) => {
  return await apiFetch("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
};