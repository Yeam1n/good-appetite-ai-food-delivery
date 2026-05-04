import { apiFetch } from "../api";
import { getToken } from "../storage";

type UploadResponse = {
  url: string;
  fileName: string;
};

const getMimeType = (uri: string) => {
  const lower = uri.toLowerCase();

  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";

  return "image/jpeg";
};

const getFileName = (uri: string) => {
  const parts = uri.split("/");
  return parts[parts.length - 1] || `image-${Date.now()}.jpg`;
};

export const uploadImageFile = async (imageUri: string): Promise<UploadResponse> => {
  const token = await getToken();

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    name: getFileName(imageUri),
    type: getMimeType(imageUri),
  } as any);

  const data = await apiFetch("/api/upload", {
    method: "POST",
    body: formData,
    isMultipart: true,
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {},
  });

  return data as UploadResponse;
};