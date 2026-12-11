
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ApiOptions extends RequestInit {
  auth?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  const { auth = true, ...requestOptions } = options;
  const token = localStorage.getItem("accessToken");

  const headers = new Headers(requestOptions.headers);

  if (!(requestOptions.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (auth && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const response = await fetch(
    `${API_BASE_URL.replace(/\/+$/, "")}${normalizedEndpoint}`,
    {
      ...requestOptions,
      headers,
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    let errorMessage = errorBody;

    if (errorBody) {
      try {
        const errorData: unknown = JSON.parse(errorBody);

        if (errorData && typeof errorData === "object") {
          const apiError = errorData as {
            message?: unknown;
            title?: unknown;
          };

          if (typeof apiError.message === "string") {
            errorMessage = apiError.message;
          } else if (typeof apiError.title === "string") {
            errorMessage = apiError.title;
          }
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }
      }
    }

    throw new Error(errorMessage || `API error: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  return undefined as T;
}
