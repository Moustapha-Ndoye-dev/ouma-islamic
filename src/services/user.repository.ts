/**
 * User Repository Implementation
 * Simple implementation using localStorage
 */

import type { User } from "@/core/entities/User";
import type { UserRepository } from "@/core/repositories/UserRepository";

const STORAGE_KEY = "app_users";

export class UserRepositoryImpl implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const users = await this.getAllUsers();
    return users.find((u) => u.id === id) || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const users = await this.getAllUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async save(user: User): Promise<User> {
    const users = await this.getAllUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    return user;
  }

  async update(user: User): Promise<User> {
    const users = await this.getAllUsers();
    const index = users.findIndex((u) => u.id === user.id);
    if (index === -1) {
      throw new Error("User not found");
    }
    users[index] = user;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    return user;
  }

  private async getAllUsers(): Promise<User[]> {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data).map((u: any) => ({
      ...u,
      createdAt: new Date(u.createdAt),
    }));
  }
}

