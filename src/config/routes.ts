/**
 * Application Routes Configuration
 * Centralized route definitions for better maintainability
 */

export const ROUTES = {
  // Public Routes
  HOME: "/",
  COURSES: "/courses",
  COURSE_DETAIL: (id: string) => `/course/${id}`,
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

  // Teacher Routes
  TEACHER_DASHBOARD: "/dashboard/teacher",
  TEACHER_COURSES: "/teacher/courses",
  TEACHER_COURSE_NEW: "/teacher/courses/new",
  TEACHER_COURSE_EDIT: (id: string) => `/teacher/courses/${id}/edit`,
  TEACHER_STUDENTS: "/teacher/students",

  // Admin Routes
  ADMIN_DASHBOARD: "/dashboard/admin",
  ADMIN_USERS: "/admin/users",
  ADMIN_COURSES: "/admin/courses",
  ADMIN_COURSE_NEW: "/admin/courses/new",
  ADMIN_COURSE_EDIT: (id: string) => `/admin/courses/${id}/edit`,

  // Legal Routes
  TERMS: "/terms",
  PRIVACY: "/privacy",
} as const;

export type RouteKey = keyof typeof ROUTES;

