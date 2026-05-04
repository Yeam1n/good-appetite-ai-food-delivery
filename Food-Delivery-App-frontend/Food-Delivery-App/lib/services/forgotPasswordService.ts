import { apiFetch } from "../api";

export const sendForgotPasswordCode = async (email: string) => {
  return await apiFetch("/auth/forgot-password/send-code", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });
};

export const verifyForgotPasswordCode = async (
  email: string,
  code: string
) => {
  return await apiFetch("/auth/forgot-password/verify-code", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, code }),
  });
};

export const resetForgotPassword = async (
  email: string,
  code: string,
  newPassword: string
) => {
  return await apiFetch("/auth/forgot-password/reset-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      code,
      newPassword,
    }),
  });
};