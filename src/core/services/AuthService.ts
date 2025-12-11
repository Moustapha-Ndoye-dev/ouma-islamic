/**
 * Auth Service - Simple Interface
 * Defines authentication operations
 */

import type { User } from "../entities/User";

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
}

export interface AuthService {
  login(email: string, password: string): Promise<{ user: User; token: AuthToken }>;
  register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
  }): Promise<{ user: User; token: AuthToken }>;
  verifyToken(token: string): Promise<{ userId: string }>;
}

