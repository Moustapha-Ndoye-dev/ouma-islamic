/**
 * Application Routes Configuration
 * Centralized route definitions for better maintainability
 */

export const ROUTES = {
  // Public Routes
  HOME: "/",
  COURSES: "/courses",
  QURAN_COURSES: "/quran/courses",
  QURAN_ASSESSMENT: "/quran/assessment",
  COURSE_DETAIL: (id: string) => `/course/${id}`,
  QURAN_COURSE_DETAIL: (surahId: string) => `/course/quran/${surahId}`,
  LESSON_DETAIL: (courseId: string, lessonId: string) => `/course/${courseId}/lesson/${lessonId}`,

  // Auth Routes
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",

  // Student Routes
  STUDENT_DASHBOARD: "/dashboard/student",
  STUDENT_COURSES: "/dashboard/courses",
  STUDENT_PROGRESS: "/dashboard/progress",

  // Student Routes - Additional
  STUDENT_ENROLLMENTS: "/dashboard/enrollments",
  STUDENT_SETTINGS: "/account/settings",

  // Legal Routes
  TERMS: "/terms",
  PRIVACY: "/privacy",
} as const;

export type RouteKey = keyof typeof ROUTES;

