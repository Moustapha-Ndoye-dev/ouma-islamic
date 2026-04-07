/**
 * Hook to get current user from localStorage
 */

import { useState, useEffect } from "react";
import { STORAGE_KEYS } from "@/config/constants";

export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "student" | "admin";
  avatar?: string;
  verses_per_session?: number;
}

export const useCurrentUser = (): CurrentUser | null => {
  const [user, setUser] = useState<CurrentUser | null>(() => {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    if (!userData) return null;
    try {
      const parsed = JSON.parse(userData);
      return {
        id: parsed.id,
        email: parsed.email,
        firstName: parsed.firstName || parsed.first_name,
        lastName: parsed.lastName || parsed.last_name,
        role: parsed.role,
        avatar: parsed.avatar,
        verses_per_session: parsed.verses_per_session,
      };
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (!userData) {
        setUser(null);
        return;
      }
      try {
        const parsed = JSON.parse(userData);
        setUser({
          id: parsed.id,
          email: parsed.email,
          firstName: parsed.firstName || parsed.first_name,
          lastName: parsed.lastName || parsed.last_name,
          role: parsed.role,
          avatar: parsed.avatar,
          verses_per_session: parsed.verses_per_session,
        });
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("user-data-updated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("user-data-updated", handleStorageChange);
    };
  }, []);

  return user;
};

export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  return !!token;
};

