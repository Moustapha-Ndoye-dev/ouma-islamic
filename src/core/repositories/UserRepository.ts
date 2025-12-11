/**
 * User Repository - Simple Interface
 * Defines how to access user data
 */

import type { User } from "../entities/User";

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<User>;
  update(user: User): Promise<User>;
}

