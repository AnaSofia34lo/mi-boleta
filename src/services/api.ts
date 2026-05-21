import { ApiResponse } from "@/types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const DEFAULT_API_URL = "http://localhost:4000/api/v1";

const getBaseUrl = (): string => {
  if (typeof window !== "undefined" && window.location) {
    // Client-side environment check
    return process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
  }
  return process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
};

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | undefined>;
}

// Global helper for fetch requests
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const baseUrl = getBaseUrl();
  const token = typeof window !== "undefined" ? localStorage.getItem("mi_boleta_token") : null;

  // Build headers
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Construct URL with query parameters
  let url = `${baseUrl}${endpoint}`;
  if (options.params) {
    const queryParams = new URLSearchParams();
    Object.entries(options.params).forEach(([key, val]) => {
      if (val !== undefined && val !== "") {
        queryParams.append(key, String(val));
      }
    });
    const queryString = queryParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, fetchOptions);

    // Handle 401 Unauthorized globally
    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("mi_boleta_token");
        localStorage.removeItem("mi_boleta_user");
        // Only redirect if not already on the login or register page
        if (!window.location.pathname.includes("/login") && !window.location.pathname.includes("/register")) {
          window.location.href = `/login?message=${encodeURIComponent("Sesión expirada. Por favor, inicia sesión de nuevo.")}`;
        }
      }
      const errJson = await response.json().catch(() => ({}));
      throw new ApiError(errJson.error || "No autorizado o token vencido", 401);
    }

    if (response.status === 204) {
      return { data: {} as T };
    }

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.error || `Error del servidor (${response.status})`,
        response.status
      );
    }

    return data as ApiResponse<T>;
  } catch (error: any) {
    console.error(`API Error in ${endpoint}:`, error.message);
    throw error;
  }
}

// REST wrapper methods
export const api = {
  get: <T>(endpoint: string, params?: Record<string, string | number | undefined>) =>
    apiRequest<T>(endpoint, { method: "GET", params }),
    
  post: <T>(endpoint: string, body: any) =>
    apiRequest<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),
    
  put: <T>(endpoint: string, body: any) =>
    apiRequest<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
    
  delete: <T>(endpoint: string) =>
    apiRequest<T>(endpoint, { method: "DELETE" }),
};
