/**
 * Lesson Progress API Service
 * Service for managing lesson progress
 */

import { apiClient } from "./api.client";
import { ApiResponse } from "./api.client";

export interface LessonProgress {
  id: number;
  user_id: number;
  lesson_id: number;
  course_id: number;
  is_completed: boolean;
  progress_percentage: number;
  started_at?: string;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  lesson?: {
    id: number;
    title: string;
  };
  course?: {
    id: number;
    title: string;
  };
}

export interface CreateProgressData {
  lesson_id: number;
  progress_percentage?: number;
  mark_completed?: boolean;
}

export interface UpdateProgressData {
  progress_percentage?: number;
  mark_completed?: boolean;
}

export interface CourseCompletion {
  course_id: number;
  completion_percentage: number;
  total_lessons: number;
  completed_lessons: number;
}

class LessonProgressService {
  /**
   * Get all progress records (optionally filtered by lesson_id)
   */
  async getProgress(lessonId?: number): Promise<ApiResponse<LessonProgress[]>> {
    const endpoint = lessonId ? `/lesson-progress?lesson_id=${lessonId}` : "/lesson-progress";
    return apiClient.get<LessonProgress[]>(endpoint);
  }

  /**
   * Get a single progress record by ID
   */
  async getProgressById(id: number): Promise<ApiResponse<LessonProgress>> {
    return apiClient.get<LessonProgress>(`/lesson-progress/${id}`);
  }

  /**
   * Create or update progress for a lesson
   */
  async createProgress(data: CreateProgressData): Promise<ApiResponse<LessonProgress>> {
    return apiClient.post<LessonProgress>("/lesson-progress", data);
  }

  /**
   * Update progress for a lesson
   */
  async updateProgress(id: number, data: UpdateProgressData): Promise<ApiResponse<LessonProgress>> {
    return apiClient.put<LessonProgress>(`/lesson-progress/${id}`, data);
  }

  /**
   * Mark a lesson as completed
   */
  async markCompleted(id: number): Promise<ApiResponse<LessonProgress>> {
    return apiClient.post<LessonProgress>(`/lesson-progress/${id}/complete`, {});
  }

  /**
   * Get course completion percentage
   */
  async getCourseCompletion(courseId: number): Promise<ApiResponse<CourseCompletion>> {
    return apiClient.get<CourseCompletion>(`/courses/${courseId}/completion`);
  }
}

export const lessonProgressService = new LessonProgressService();

