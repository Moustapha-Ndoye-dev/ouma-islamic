/**
 * User API Service
 * Service for managing user profile
 */

import { apiClient, ApiResponse } from "./api.client";

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  role: "student" | "admin";
  avatar?: string | null;
  is_active: boolean;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
  verses_per_session?: number;
}

export interface UpdateUserData {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
  avatar?: File;
  verses_per_session?: number;
}

class UserService {
  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    return apiClient.get<User>("/me");
  }

  /**
   * Get a user by ID
   */
  async getUser(id: number): Promise<ApiResponse<User>> {
    return apiClient.get<User>(`/users/${id}`);
  }

  /**
   * Update user profile
   */
  async updateUser(id: number, data: UpdateUserData): Promise<ApiResponse<User>> {
    return apiClient.put<User>(`/users/${id}`, data);
  }

  /**
   * Get all users (Admin only)
   */
  async getUsers(params?: {
    role?: string;
    is_active?: boolean;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<ApiResponse<User[]>> {
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append("role", params.role);
    if (params?.is_active !== undefined) queryParams.append("is_active", String(params.is_active ? 1 : 0));
    if (params?.search) queryParams.append("search", params.search);
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));

    const endpoint = `/users${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return apiClient.get<User[]>(endpoint);
  }
}

export const userService = new UserService();

