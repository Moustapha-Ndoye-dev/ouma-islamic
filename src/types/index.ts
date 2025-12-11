/**
 * Global Type Definitions
 * Centralized type definitions for the entire application
 */

import { USER_ROLES, COURSE_LEVELS } from "@/config/constants";

// User Types
export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt?: Date;
}

// Auth Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

// Course Types
export type CourseLevel = (typeof COURSE_LEVELS)[keyof typeof COURSE_LEVELS];

export interface Verse {
  id: string;
  arabic: string;
  translation: string;
  audioUrl?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: string;
  videoUrl?: string;
  audioUrl?: string;
  content?: string;
  verses?: Verse[];
  order: number;
  isCompleted: boolean;
  isLocked: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar?: string;
  thumbnail: string;
  duration: string;
  lessonsCount: number;
  level: CourseLevel;
  category: string;
  progress: number;
  lessons: Lesson[];
  price?: number;
  rating?: number;
  studentsCount?: number;
  featured?: boolean;
}

// Dashboard Types
export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalLessons: number;
  completionRate: number;
  revenue?: number;
}

export interface Progress {
  lessonId: string;
  courseId: string;
  userId: string;
  completed: boolean;
  completedAt?: Date;
  progressPercentage: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}

// Form Types
export interface FormFieldError {
  field: string;
  message: string;
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

