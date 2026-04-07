/**
 * Enrollment API Service
 * Service for managing course enrollments
 */

import { apiClient } from "./api.client";
import { ApiResponse } from "./api.client";

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  status: "active" | "completed" | "cancelled";
  enrolled_at: string;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  course?: {
    id: number;
    title: string;
    slug: string;
  };
}

export interface CreateEnrollmentData {
  course_id: number;
  status?: "active" | "completed" | "cancelled";
}

export interface UpdateEnrollmentData {
  status?: "active" | "completed" | "cancelled";
}

class EnrollmentService {
  /**
   * Get all enrollments (optionally filtered by course_id or user_id)
   */
  async getEnrollments(courseId?: number, userId?: number): Promise<ApiResponse<Enrollment[]>> {
    const params = new URLSearchParams();
    if (courseId) params.append("course_id", courseId.toString());
    if (userId) params.append("user_id", userId.toString());
    const endpoint = params.toString() ? `/enrollments?${params.toString()}` : "/enrollments";
    return apiClient.get<Enrollment[]>(endpoint);
  }

  /**
   * Get a single enrollment by ID
   */
  async getEnrollment(id: number): Promise<ApiResponse<Enrollment>> {
    return apiClient.get<Enrollment>(`/enrollments/${id}`);
  }

  /**
   * Enroll in a course
   * Can use either courseId or surahId (for Quran courses)
   */
  async enrollInCourse(courseId?: number, surahId?: number): Promise<ApiResponse<Enrollment>> {
    if (surahId) {
      // For Quran courses, use the alternative endpoint with surah_id
      return apiClient.post<Enrollment>(`/enroll`, { surah_id: surahId });
    }
    if (courseId) {
      // For regular courses, use the course endpoint
      return apiClient.post<Enrollment>(`/courses/${courseId}/enroll`, {});
    }
    throw new Error('Either courseId or surahId must be provided');
  }

  /**
   * Update an enrollment
   */
  async updateEnrollment(id: number, data: UpdateEnrollmentData): Promise<ApiResponse<Enrollment>> {
    return apiClient.put<Enrollment>(`/enrollments/${id}`, data);
  }

  /**
   * Cancel an enrollment
   */
  async cancelEnrollment(id: number): Promise<ApiResponse<void>> {
    return apiClient.put<Enrollment>(`/enrollments/${id}`, { status: "cancelled" });
  }

  /**
   * Get all enrollments (Admin only)
   */
  async getAllEnrollments(): Promise<ApiResponse<Enrollment[]>> {
    return apiClient.get<Enrollment[]>("/enrollments");
  }
}

export const enrollmentService = new EnrollmentService();

