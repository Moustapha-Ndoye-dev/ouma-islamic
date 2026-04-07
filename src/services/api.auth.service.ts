/**
 * API Auth Service Implementation
 * Real implementation using Laravel API
 */

import type { User, UserRole } from "@/core/entities/User";
import type { AuthService, AuthToken } from "@/core/services/AuthService";
import { apiClient } from "./api.client";
import { createUser } from "@/core/entities/User";

interface ApiUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  avatar?: string | null;
  is_active: boolean;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
  verses_per_session?: number;
}

interface LoginApiResponse {
  user: ApiUser;
  token: string;
  token_type: string;
}

interface RegisterApiResponse {
  user: ApiUser;
  token: string;
  token_type: string;
}

export class ApiAuthService implements AuthService {
  async login(email: string, password: string): Promise<{ user: User; token: AuthToken }> {
    try {
      const response = await apiClient.post<LoginApiResponse>("/login", {
        email,
        password,
      });

      if (!response.data) {
        throw new Error(response.message || "Login failed");
      }

      const { user: apiUser, token } = response.data;

      // Transform API user to domain user
      const userData = createUser({
        email: apiUser.email,
        firstName: apiUser.first_name,
        lastName: apiUser.last_name,
        role: apiUser.role as UserRole,
      });

      // Override the generated ID with the API ID
      const user: User = {
        ...userData,
        id: String(apiUser.id),
        verses_per_session: apiUser.verses_per_session,
      };

      return {
        user,
        token: {
          accessToken: token,
          refreshToken: "", // Laravel Sanctum doesn't use refresh tokens by default
        },
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Invalid credentials";
      throw new Error(message);
    }
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }): Promise<{ user: User; token: AuthToken }> {
    try {
      const payload = {
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        password: data.password,
        password_confirmation: data.password,
        role: data.role || "student",
      };

      const response = await apiClient.post<RegisterApiResponse>("/register", payload);

      if (!response.data) {
        throw new Error(response.message || "Registration failed");
      }

      const { user: apiUser, token } = response.data;

      // Transform API user to domain user
      const userData = createUser({
        email: apiUser.email,
        firstName: apiUser.first_name,
        lastName: apiUser.last_name,
        role: apiUser.role as UserRole,
      });

      // Override the generated ID with the API ID
      const user: User = {
        ...userData,
        id: String(apiUser.id),
        verses_per_session: apiUser.verses_per_session,
      };

      return {
        user,
        token: {
          accessToken: token,
          refreshToken: "",
        },
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Registration failed";
      throw new Error(message);
    }
  }

  async verifyToken(token: string): Promise<{ userId: string }> {
    try {
      const response = await apiClient.get<ApiUser>("/me");

      if (!response.data) {
        throw new Error("Invalid token");
      }

      return {
        userId: String(response.data.id),
      };
    } catch (error: unknown) {
      throw new Error("Invalid token");
    }
  }
}

