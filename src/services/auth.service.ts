/**
 * Auth Service Implementation
 * Simple implementation using localStorage
 */

import type { User, UserRole } from "@/core/entities/User";
import type { AuthService, AuthToken } from "@/core/services/AuthService";
import type { UserRepository } from "@/core/repositories/UserRepository";
import { createUser } from "@/core/entities/User";

export class AuthServiceImpl implements AuthService {
  constructor(private userRepo: UserRepository) {}

  async login(email: string, password: string): Promise<{ user: User; token: AuthToken }> {
    // Find user
    const user = await this.userRepo.findByEmail(email);
    if (!user || !user.isActive) {
      throw new Error("Invalid credentials");
    }

    // In production, verify password hash here
    // For now, simple check
    const storedPassword = localStorage.getItem(`password_${user.id}`);
    if (storedPassword !== password) {
      throw new Error("Invalid credentials");
    }

    // Generate tokens
    const token = this.generateToken(user);

    return { user, token };
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
  }): Promise<{ user: User; token: AuthToken }> {
    // Check if user exists
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) {
      throw new Error("User already exists");
    }

    // Create user
    const user = createUser({
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as UserRole,
    });

    // Save user
    const savedUser = await this.userRepo.save(user);

    // Store password (in production, hash it!)
    localStorage.setItem(`password_${savedUser.id}`, data.password);

    // Generate tokens
    const token = this.generateToken(savedUser);

    return { user: savedUser, token };
  }

  async verifyToken(token: string): Promise<{ userId: string }> {
    try {
      // Simple token verification (in production, use JWT)
      const payload = JSON.parse(atob(token));
      return { userId: payload.userId };
    } catch {
      throw new Error("Invalid token");
    }
  }

  private generateToken(user: User): AuthToken {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + 3600000, // 1 hour
    };

    return {
      accessToken: btoa(JSON.stringify(payload)),
      refreshToken: crypto.randomUUID(),
    };
  }
}

