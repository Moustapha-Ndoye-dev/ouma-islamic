/**
 * Quran Verse Progress API Service
 * Service for managing Quran verse progress
 */

import { apiClient, ApiResponse } from "./api.client";

export interface QuranVerseProgress {
  id: number;
  user_id: number;
  verse_id: number;
  surah_id: number;
  course_id: number;
  is_memorized: boolean;
  is_recited: boolean;
  attempts: number;
  started_at?: string;
  completed_at?: string;
  verse?: {
    id: number;
    verse_number: number;
    text: string;
    translation: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface QuranStats {
  total_verses: number;
  memorized_verses: number;
  recited_verses: number;
  progress_percentage: number;
}

class QuranVerseProgressService {
  /**
   * Get progress for verses (optionally filtered by course_id, surah_id, or verse_id)
   */
  async getProgress(params?: {
    course_id?: number;
    surah_id?: number;
    verse_id?: number;
  }): Promise<ApiResponse<QuranVerseProgress[]>> {
    const queryParams = new URLSearchParams();
    if (params?.course_id) queryParams.append("course_id", String(params.course_id));
    if (params?.surah_id) queryParams.append("surah_id", String(params.surah_id));
    if (params?.verse_id) queryParams.append("verse_id", String(params.verse_id));
    
    const endpoint = `/quran-verse-progress${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    return apiClient.get<QuranVerseProgress[]>(endpoint);
  }

  /**
   * Mark a verse as memorized
   */
  async markAsMemorized(verseId: number): Promise<ApiResponse<QuranVerseProgress>> {
    return apiClient.post<QuranVerseProgress>(`/quran-verses/${verseId}/memorize`);
  }

  /**
   * Mark a verse as recited
   */
  async markAsRecited(verseId: number): Promise<ApiResponse<QuranVerseProgress>> {
    return apiClient.post<QuranVerseProgress>(`/quran-verses/${verseId}/recite`);
  }

  /**
   * Get progress by surah_id
   */
  async getProgressBySurah(surahId: number): Promise<ApiResponse<QuranVerseProgress[]>> {
    return this.getProgress({ surah_id: surahId });
  }

  /**
   * Get progress statistics for a course
   */
  async getStats(courseId: number): Promise<ApiResponse<QuranStats>> {
    return apiClient.get<QuranStats>(`/courses/${courseId}/quran-stats`);
  }
}

export const quranVerseProgressService = new QuranVerseProgressService();

