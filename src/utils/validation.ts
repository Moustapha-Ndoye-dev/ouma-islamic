/**
 * Validation Utilities
 * Reusable validation functions
 */

import { VALIDATION } from "@/config/constants";
import type { LoginFormData, RegisterFormData } from "@/types";

export const validateEmail = (email: string): boolean => {
  return VALIDATION.EMAIL_REGEX.test(email);
};

export const validatePassword = (password: string): string | null => {
  if (password.length < VALIDATION.MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${VALIDATION.MIN_PASSWORD_LENGTH} caractères`;
  }
  if (password.length > VALIDATION.MAX_PASSWORD_LENGTH) {
    return `Le mot de passe ne peut pas dépasser ${VALIDATION.MAX_PASSWORD_LENGTH} caractères`;
  }
  return null;
};

export const validateLoginForm = (values: LoginFormData): Partial<Record<keyof LoginFormData, string>> => {
  const errors: Partial<Record<keyof LoginFormData, string>> = {};

  if (!values.email) {
    errors.email = "L'email est requis";
  } else if (!validateEmail(values.email)) {
    errors.email = "L'email n'est pas valide";
  }

  if (!values.password) {
    errors.password = "Le mot de passe est requis";
  }

  return errors;
};

export const validateRegisterForm = (values: RegisterFormData): Partial<Record<keyof RegisterFormData, string>> => {
  const errors: Partial<Record<keyof RegisterFormData, string>> = {};

  if (!values.firstName.trim()) {
    errors.firstName = "Le prénom est requis";
  }

  if (!values.lastName.trim()) {
    errors.lastName = "Le nom est requis";
  }

  if (!values.email) {
    errors.email = "L'email est requis";
  } else if (!validateEmail(values.email)) {
    errors.email = "L'email n'est pas valide";
  }

  if (!values.password) {
    errors.password = "Le mot de passe est requis";
  } else {
    const passwordError = validatePassword(values.password);
    if (passwordError) {
      errors.password = passwordError;
    }
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "La confirmation du mot de passe est requise";
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Les mots de passe ne correspondent pas";
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = "Vous devez accepter les conditions d'utilisation";
  }

  return errors;
};

