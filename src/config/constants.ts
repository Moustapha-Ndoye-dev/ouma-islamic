/**
 * Application Constants
 * Centralized constants for better maintainability
 */

// App Information
export const APP_CONFIG = {
  NAME: "Al-Quran Academy",
  SHORT_NAME: "Al-Quran",
  TAGLINE: "Academy",
  DESCRIPTION: "Plateforme d'apprentissage coranique en ligne",
} as const;

// Feature List
export const FEATURES = [
  "Accès à plus de 120 leçons",
  "Suivi de progression personnalisé",
  "Communauté d'apprenants active",
] as const;

// Social Login Providers
export const SOCIAL_PROVIDERS = {
  GOOGLE: "google",
  GITHUB: "github",
} as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[keyof typeof SOCIAL_PROVIDERS];

// User Roles
export const USER_ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

// Course Levels
export const COURSE_LEVELS = {
  BEGINNER: "Débutant",
  INTERMEDIATE: "Intermédiaire",
  ADVANCED: "Avancé",
} as const;

export type CourseLevel = (typeof COURSE_LEVELS)[keyof typeof COURSE_LEVELS];

// Stats
export const STATS = {
  TOTAL_STUDENTS: 5000,
  TOTAL_LESSONS: 120,
  SATISFACTION_RATE: 98,
  TOTAL_TEACHERS: 50,
} as const;

// Form Validation
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
} as const;

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  TIMEOUT: 30000,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: "auth_token",
  USER_DATA: "user_data",
  THEME: "theme",
  REMEMBER_ME: "remember_me",
} as const;

// Animation Durations
export const ANIMATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
} as const;

