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
  id: number;
  lesson_id: number;
  arabic: string;
  translation?: string;
  audio_url?: string;
  verse_number?: number;
  order: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: string;
  videoUrl?: string;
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
  id: number;
  lesson_id: number;
  course_id: number;
  user_id: number;
  is_completed: boolean;
  progress_percentage: number;
  started_at?: string;
  completed_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order: number;
  is_active: boolean;
  courses_count?: number;
}

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  status: "active" | "completed" | "cancelled";
  enrolled_at: string;
  completed_at?: string;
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

