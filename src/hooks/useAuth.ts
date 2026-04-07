/**
 * Auth Hook - Clean Architecture
 * Simple hook using use cases
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoginUseCase } from "@/use-cases/auth/login.use-case";
import { RegisterUseCase } from "@/use-cases/auth/register.use-case";
import { ApiAuthService } from "@/services/api.auth.service";
import { ROUTES } from "@/config/routes";
import { STORAGE_KEYS } from "@/config/constants";
import { quranService } from "@/services/quran.service";

// Create services (singleton pattern) - Using API service
const authService = new ApiAuthService();
const loginUseCase = new LoginUseCase(authService);
const registerUseCase = new RegisterUseCase(authService);

export const useAuth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password: string, rememberMe?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const result = await loginUseCase.execute({ email, password });
      
      // Store auth data
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, result.token.accessToken);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(result.user));
      
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, "true");
      }
      
      if (!quranService.hasCompletedAssessment()) {
        navigate(ROUTES.QURAN_ASSESSMENT);
      } else {
        navigate(ROUTES.STUDENT_DASHBOARD);
      }
    } catch (err: any) {
      setError(err.message || "Connexion échouée");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const result = await registerUseCase.execute(data);
      
      // Store auth data
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, result.token.accessToken);
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(result.user));
      
      navigate(ROUTES.LOGIN);
    } catch (err: any) {
      setError(err.message || "Inscription échouée");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const socialLogin = async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);
    try {
      // TODO: Implement social login use case
      console.log(`Login with ${provider}`);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      if (!quranService.hasCompletedAssessment()) {
        navigate(ROUTES.QURAN_ASSESSMENT);
      } else {
        navigate(ROUTES.STUDENT_DASHBOARD);
      }
    } catch (err: any) {
      setError(err.message || "Connexion sociale échouée");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Call API logout endpoint
      const { apiClient } = await import("@/services/api.client");
      await apiClient.post("/logout");
    } catch (error) {
      // Continue with logout even if API call fails
      console.error("Logout API call failed:", error);
    } finally {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_DATA);
      localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
      navigate(ROUTES.HOME);
    }
  };

  return {
    login,
    register,
    socialLogin,
    logout,
    isLoading: loading,
    loading,
    error,
  };
};

