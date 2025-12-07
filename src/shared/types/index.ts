// Core types for the Al-Quran Academy platform

export type UserRole = 'student' | 'professor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  lessons: number;
  duration: string;
  students: number;
  rating: number;
  image: string;
  professorId: string;
  professorName: string;
  featured?: boolean;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content?: string;
  audioUrl?: string;
  videoUrl?: string;
  order: number;
  duration: string;
}

export interface Progress {
  lessonId: string;
  userId: string;
  completed: boolean;
  completedAt?: Date;
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalLessons: number;
  completionRate: number;
}
