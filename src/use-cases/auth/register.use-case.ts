/**
 * Register Use Case
 * Simple business logic for user registration
 */

import type { User } from "@/core/entities/User";
import type { AuthService } from "@/core/services/AuthService";
import type { AuthToken } from "@/core/services/AuthService";

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
}

export interface RegisterResponse {
  user: User;
  token: AuthToken;
}

export class RegisterUseCase {
  constructor(private authService: AuthService) {}

  async execute(request: RegisterRequest): Promise<RegisterResponse> {
    // Validate input
    if (!request.email || !request.password) {
      throw new Error("Email and password are required");
    }
    if (!request.firstName || !request.lastName) {
      throw new Error("First name and last name are required");
    }
    if (request.password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    // Execute registration
    return await this.authService.register({
      email: request.email,
      password: request.password,
      firstName: request.firstName,
      lastName: request.lastName,
      role: request.role || "student",
    });
  }
}

