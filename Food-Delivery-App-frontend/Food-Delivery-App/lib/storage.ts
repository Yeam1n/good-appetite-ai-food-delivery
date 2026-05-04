import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "token";
const ROLE_KEY = "user_role";

export const saveToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const getToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const deleteToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

export const saveUserRole = async (role: string): Promise<void> => {
  await SecureStore.setItemAsync(ROLE_KEY, role || "");
};

export const getUserRole = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(ROLE_KEY);
};

export const deleteUserRole = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(ROLE_KEY);
};

export const saveAuthSession = async (
  token: string,
  role: string
): Promise<void> => {
  await saveToken(token);
  await saveUserRole(role);
};

export const clearAuthSession = async (): Promise<void> => {
  await deleteToken();
  await deleteUserRole();
};