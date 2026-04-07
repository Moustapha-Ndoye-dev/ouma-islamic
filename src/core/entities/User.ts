/**
 * User Entity - Simple and Clean
 * Represents a user in the system
 */

export type UserRole = "student" | "admin";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  isActive: boolean;
  verses_per_session?: number;
}

export const createUser = (data: Omit<User, "id" | "createdAt" | "isActive">): User => {
  return {
    id: crypto.randomUUID(),
    ...data,
    createdAt: new Date(),
    isActive: true,
  };
};

export const getUserFullName = (user: User): string => {
  return `${user.firstName} ${user.lastName}`;
};

