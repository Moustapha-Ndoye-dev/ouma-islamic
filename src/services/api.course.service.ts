/**
 * Course API Service
 * Service for managing courses (CRUD operations)
 */

import { apiClient } from "./api.client";
import { ApiResponse } from "./api.client";

export interface Course {
  id: number;
  title: string;
  slug: string;
  description: string;
  category_id: number;
  surah_id?: number | null;
  instructor_id: number;
  level: "Débutant" | "Intermédiaire" | "Avancé";
  thumbnail?: string | null;
  duration?: string | null;
  price?: number | null;
  featured: boolean;
  is_published: boolean;
  rating?: number | null;
  students_count?: number;
  lessons_count?: number;
  created_at?: string;
  updated_at?: string;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  instructor?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  surah?: {
    id: number;
    number: number;
    name: string;
    transliteration: string;
    translation: string;
    type: "meccan" | "medinan";
    total_verses: number;
  };
}

export interface CreateCourseData {
  title: string;
  slug?: string;
  description: string;
  category_id: number;
  level: "Débutant" | "Intermédiaire" | "Avancé";
  thumbnail?: string | null;
  duration?: string | null;
  price?: number | null;
  featured?: boolean;
}

export interface UpdateCourseData {
  title?: string;
  slug?: string;
  description?: string;
  category_id?: number;
  level?: "Débutant" | "Intermédiaire" | "Avancé";
  thumbnail?: string | null;
  duration?: string | null;
  price?: number | null;
  featured?: boolean;
  is_published?: boolean;
}

class CourseService {
  /**
   * Get all courses (public, published only by default)
   */
  async getCourses(params?: {
    category?: number;
    level?: string;
    featured?: boolean;
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<ApiResponse<Course[]>> {
    const queryParams = new URLSearchParams();
    if (params?.category) queryParams.append("category", String(params.category));
    if (params?.level) queryParams.append("level", params.level);
    if (params?.featured !== undefined) queryParams.append("featured", String(params.featured ? 1 : 0));
    if (params?.search) queryParams.append("search", params.search);
    if (params?.page) queryParams.append("page", String(params.page));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    
    const endpoint = `/courses${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await apiClient.get<Course[]>(endpoint);
    // Ensure data is always an array
    if (response.data && !Array.isArray(response.data)) {
      return { ...response, data: [] };
    }
    return response;
  }

  /**
   * Get a single course by ID
   */
  async getCourse(id: number): Promise<ApiResponse<Course>> {
    return apiClient.get<Course>(`/courses/${id}`);
  }

  /**
   * Create a new course (Teacher/Admin only)
   */
  async createCourse(data: CreateCourseData): Promise<ApiResponse<Course>> {
    return apiClient.post<Course>("/courses", data);
  }

  /**
   * Update an existing course (Teacher/Admin only)
   */
  async updateCourse(id: number, data: UpdateCourseData): Promise<ApiResponse<Course>> {
    return apiClient.put<Course>(`/courses/${id}`, data);
  }

  /**
   * Delete a course (Teacher/Admin only)
   */
  async deleteCourse(id: number): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/courses/${id}`);
  }

  /**
   * Enroll in a course (Student only)
   */
  async enrollInCourse(courseId: number): Promise<ApiResponse<{ message: string }>> {
    return apiClient.post<{ message: string }>(`/courses/${courseId}/enroll`);
  }

  /**
   * Start a course (create initial progress)
   */
  async startCourse(courseId: number): Promise<ApiResponse<{ course_id: number; lesson_id?: number; progress_id?: number; has_lessons?: boolean }>> {
    return apiClient.post<{ course_id: number; lesson_id?: number; progress_id?: number; has_lessons?: boolean }>(`/courses/${courseId}/start`);
  }
}

export const courseService = new CourseService();

