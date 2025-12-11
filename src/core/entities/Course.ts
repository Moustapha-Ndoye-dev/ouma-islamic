/**
 * Course Entity - Simple and Clean
 * Represents a course in the system
 */

export type CourseLevel = "Débutant" | "Intermédiaire" | "Avancé";

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: string;
  order: number;
  isCompleted: boolean;
  isLocked: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  instructorName: string;
  level: CourseLevel;
  thumbnail: string;
  duration: string;
  lessons: Lesson[];
  price?: number;
  createdAt: Date;
}

export const createCourse = (data: Omit<Course, "id" | "createdAt" | "lessons">): Course => {
  return {
    id: crypto.randomUUID(),
    ...data,
    lessons: [],
    createdAt: new Date(),
  };
};

