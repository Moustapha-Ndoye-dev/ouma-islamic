/**
 * Login Use Case
 * Simple business logic for user login
 */

import type { User } from "@/core/entities/User";
import type { AuthService } from "@/core/services/AuthService";
import type { AuthToken } from "@/core/services/AuthService";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: AuthToken;
}

export class LoginUseCase {
  constructor(private authService: AuthService) {}

  async execute(request: LoginRequest): Promise<LoginResponse> {
    // Validate input
    if (!request.email || !request.password) {
      throw new Error("Email and password are required");
    }

    // Execute login
    return await this.authService.login(request.email, request.password);
  }
}

