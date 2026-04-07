/**
 * Lesson API Service
 * Service for managing lessons (CRUD operations)
 */

import { apiClient } from "./api.client";
import { ApiResponse } from "./api.client";

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  slug: string;
  description: string;
  content?: string | null;
  video_url?: string | null;
  audio_url?: string | null;
  duration?: string | null;
  order: number;
  is_locked: boolean;
  created_at?: string;
  updated_at?: string;
  course?: {
    id: number;
    title: string;
  };
  verses?: Array<{
    id: number;
    arabic: string;
    translation?: string | null;
    verse_number?: number | null;
    audio_url?: string | null;
    order: number;
  }>;
}

export interface CreateLessonData {
  course_id: number;
  title: string;
  slug?: string;
  description: string;
  content?: string | null;
  video_url?: string | null;
  audio_url?: string | null;
  duration?: string | null;
  order?: number;
  is_locked?: boolean;
}

export interface UpdateLessonData {
  title?: string;
  slug?: string;
  description?: string;
  content?: string | null;
  video_url?: string | null;
  audio_url?: string | null;
  duration?: string | null;
  order?: number;
  is_locked?: boolean;
}

class LessonService {
  /**
   * Get all lessons (optionally filtered by course)
   */
  async getLessons(courseId?: number): Promise<ApiResponse<Lesson[]>> {
    const endpoint = courseId ? `/lessons?course_id=${courseId}` : "/lessons";
    return apiClient.get<Lesson[]>(endpoint);
  }

  /**
   * Get a single lesson by ID
   */
  async getLesson(id: number): Promise<ApiResponse<Lesson>> {
    return apiClient.get<Lesson>(`/lessons/${id}`);
  }

  /**
   * Create a new lesson (Teacher/Admin only)
   */
  async createLesson(data: CreateLessonData): Promise<ApiResponse<Lesson>> {
    return apiClient.post<Lesson>("/lessons", data);
  }

  /**
   * Update an existing lesson (Teacher/Admin only)
   */
  async updateLesson(id: number, data: UpdateLessonData): Promise<ApiResponse<Lesson>> {
    return apiClient.put<Lesson>(`/lessons/${id}`, data);
  }

  /**
   * Delete a lesson (Teacher/Admin only)
   */
  async deleteLesson(id: number): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/lessons/${id}`);
  }
}

export const lessonService = new LessonService();

