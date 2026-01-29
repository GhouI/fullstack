import {
  ApiError,
  ValidationError,
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  NetworkError,
} from "./errors";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Get session token from cookie (client-side only)
 */
function getSessionToken(): string | null {
  if (typeof document === "undefined") return null;

  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const trimmed = cookie.trim();
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;

    const name = trimmed.slice(0, eqIndex);
    const value = trimmed.slice(eqIndex + 1);

    if (name === "better-auth.session_token") {
      return decodeURIComponent(value);
    }
  }
  return null;
}

/**
 * Core API client with typed methods and automatic error handling
 */
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Parse error response and throw appropriate typed error
   */
  private async handleErrorResponse(response: Response): Promise<never> {
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    switch (response.status) {
      case 400:
        throw new ValidationError(data);
      case 401:
        throw new UnauthorizedError(data);
      case 404:
        throw new NotFoundError(data);
      case 409:
        throw new ConflictError(data);
      default:
        throw new ApiError(response.status, response.statusText, data);
    }
  }

  /**
   * Make a fetch request with standard options
   */
  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Add session token to Authorization header for cross-origin requests
    const sessionToken = getSessionToken();
    if (sessionToken) {
      headers["Authorization"] = `Bearer ${sessionToken}`;
    }

    const options: RequestInit = {
      method,
      credentials: "include",
      headers,
    };

    if (body !== undefined) {
      options.body = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(url, options);
    } catch (error) {
      throw new NetworkError(
        error instanceof Error ? error.message : "Network request failed",
      );
    }

    if (!response.ok) {
      await this.handleErrorResponse(response);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  /**
   * GET request
   */
  async get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  /**
   * POST request
   */
  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  /**
   * PUT request
   */
  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("PUT", path, body);
  }

  /**
   * DELETE request
   */
  async delete<T>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }
}

/**
 * Singleton API client instance
 */
export const apiClient = new ApiClient();

export { ApiClient };
