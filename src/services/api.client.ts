/**
 * API Client
 * Centralized HTTP client for API requests using Axios
 */

import axios, { AxiosInstance, AxiosError, AxiosResponse } from "axios";
import { API_CONFIG, STORAGE_KEYS } from "@/config/constants";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  error?: string;
}

export class ApiClient {
  private readonly client: AxiosInstance;

  constructor(baseUrl: string = API_CONFIG.BASE_URL) {
    this.client = axios.create({
      baseURL: baseUrl.replace(/\/$/, ""), // Remove trailing slash
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    // Request interceptor - Add auth token to headers
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - Handle errors globally
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        // Handle 401 Unauthorized - clear token and redirect to login
        if (response.status === 401) {
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER_DATA);
          globalThis.location.href = "/login";
        }
        return response;
      },
      (error: AxiosError<ApiResponse>) => {
        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER_DATA);
          globalThis.location.href = "/login";
          return Promise.reject(error);
        }

        // Handle 422 validation errors with detailed messages
        if (error.response?.status === 422 && error.response.data?.errors) {
          const errorMessages = Object.entries(error.response.data.errors)
            .map(([field, messages]) => {
              return Array.isArray(messages) ? messages.join(", ") : String(messages);
            })
            .join("; ");
          const validationError = new Error(
            errorMessages || error.response.data.message || "Erreur de validation"
          );
          return Promise.reject(validationError);
        }

        // Handle other errors
        const errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "API request failed: Unknown error";
        return Promise.reject(new Error(errorMessage));
      }
    );
  }

  async get<T>(endpoint: string, config?: { params?: Record<string, string | number | boolean> }): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<ApiResponse<T>>(endpoint, config);
      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("API request failed: Unknown error");
    }
  }

  async post<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<ApiResponse<T>>(endpoint, data);
      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("API request failed: Unknown error");
    }
  }

  async put<T>(endpoint: string, data?: unknown): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<ApiResponse<T>>(endpoint, data);
      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("API request failed: Unknown error");
    }
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<ApiResponse<T>>(endpoint);
      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("API request failed: Unknown error");
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
