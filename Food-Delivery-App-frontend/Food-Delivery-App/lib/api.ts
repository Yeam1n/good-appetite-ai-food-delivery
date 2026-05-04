export const BASE_URL = "https://palmer-steelless-flushedly.ngrok-free.dev";

type ApiOptions = RequestInit & {
  isMultipart?: boolean;
};

export const apiFetch = async (url: string, options: ApiOptions = {}) => {
  try {
    const { isMultipart = false, headers, ...restOptions } = options;

    const finalHeaders: Record<string, string> = {
      "ngrok-skip-browser-warning": "true",
      ...((headers as Record<string, string>) || {}),
    };

    if (!isMultipart) {
      finalHeaders["Content-Type"] = "application/json";
    }

    const res = await fetch(`${BASE_URL}${url}`, {
      ...restOptions,
      headers: finalHeaders,
    });

    const rawText = await res.text();
    const contentType = res.headers.get("content-type") || "";

    let data: any = {};

    if (rawText) {
      if (contentType.includes("application/json")) {
        try {
          data = JSON.parse(rawText);
        } catch (error) {
          console.log("INVALID JSON RESPONSE:", rawText);
          throw new Error("Server returned invalid JSON");
        }
      } else {
        data = rawText;
      }
    }

    if (!res.ok) {
      console.log("API ERROR:", data || rawText);
      throw new Error(
        typeof data === "object" && data?.message
          ? data.message
          : `API Error (${res.status})`
      );
    }

    return data;
  } catch (error: any) {
    console.log("FETCH ERROR:", error?.message || error);
    throw error;
  }
};