/**
 * Verse API Service
 * Service for managing verses (CRUD operations)
 */

import { apiClient } from "./api.client";
import { ApiResponse } from "./api.client";

export interface Verse {
  id: number;
  lesson_id: number;
  arabic: string;
  translation?: string;
  verse_number?: number;
  order: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateVerseData {
  lesson_id: number;
  arabic: string;
  translation?: string;
  verse_number?: number;
  order?: number;
}

export interface UpdateVerseData {
  arabic?: string;
  translation?: string;
  verse_number?: number;
  order?: number;
}

class VerseService {
  /**
   * Get all verses (optionally filtered by lesson_id)
   */
  async getVerses(lessonId?: number): Promise<ApiResponse<Verse[]>> {
    const endpoint = lessonId ? `/verses?lesson_id=${lessonId}` : "/verses";
    return apiClient.get<Verse[]>(endpoint);
  }

  /**
   * Get a single verse by ID
   */
  async getVerse(id: number): Promise<ApiResponse<Verse>> {
    return apiClient.get<Verse>(`/verses/${id}`);
  }

  /**
   * Create a new verse
   */
  async createVerse(data: CreateVerseData): Promise<ApiResponse<Verse>> {
    return apiClient.post<Verse>("/verses", data);
  }

  /**
   * Update an existing verse
   */
  async updateVerse(id: number, data: UpdateVerseData): Promise<ApiResponse<Verse>> {
    return apiClient.put<Verse>(`/verses/${id}`, data);
  }

  /**
   * Delete a verse
   */
  async deleteVerse(id: number): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/verses/${id}`);
  }
}

export const verseService = new VerseService();

