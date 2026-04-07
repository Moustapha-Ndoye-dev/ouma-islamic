/**
 * Quran API Service
 * Service for managing Quran data from API
 */

import { apiClient, ApiResponse } from "./api.client";

export interface Surah {
  id: number;
  number: number;
  name: string;
  transliteration: string;
  translation: string;
  type: "meccan" | "medinan";
  total_verses: number;
  verses?: QuranVerse[];
  created_at?: string;
  updated_at?: string;
}

export interface QuranVerse {
  id: number;
  surah_id: number;
  verse_number: number;
  text: string;
  translation: string;
  surah?: Surah;
  created_at?: string;
  updated_at?: string;
}

class QuranService {
  /**
   * Get all surahs
   */
  async getSurahs(params?: {
    search?: string;
    type?: "meccan" | "medinan";
    sort_by?: string;
    sort_order?: "asc" | "desc";
  }): Promise<ApiResponse<Surah[]>> {
    console.log("[QuranAPI] getSurahs - Début", { params });
    try {
      // Construire l'URL avec les paramètres
      const queryParams = new URLSearchParams();
      if (params?.search) queryParams.append("search", params.search);
      if (params?.type) queryParams.append("type", params.type);
      if (params?.sort_by) queryParams.append("sort_by", params.sort_by);
      if (params?.sort_order) queryParams.append("sort_order", params.sort_order);
      
      const queryString = queryParams.toString();
      const endpoint = queryString ? `/quran/surahs?${queryString}` : "/quran/surahs";
      console.log("[QuranAPI] getSurahs - Endpoint final", { endpoint });

      const response = await apiClient.get<Surah[]>(endpoint);
      console.log("[QuranAPI] getSurahs - Réponse reçue", {
        success: response.success,
        dataLength: Array.isArray(response.data) ? response.data.length : 0,
        data: Array.isArray(response.data) ? response.data.slice(0, 3) : undefined, // Log first 3 items
      });
      if (!response.success) {
        console.error("[QuranAPI] getSurahs - Erreur dans la réponse", response);
      }
      if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
        console.warn("[QuranAPI] getSurahs - Aucune sourate dans la réponse", response);
      }
      return response;
    } catch (error) {
      console.error("[QuranAPI] getSurahs - Erreur lors de l'appel API", error);
      throw error;
    }
  }

  /**
   * Get a surah by ID or number
   */
  async getSurahById(id: number | string, includeVerses = false): Promise<ApiResponse<Surah>> {
    console.log("[QuranAPI] getSurahById - Début", { id, includeVerses });
    const response = await apiClient.get<ApiResponse<Surah>>(`/quran/surahs/${id}`);
    console.log("[QuranAPI] getSurahById - Réponse reçue", {
      success: response.data.success,
      hasData: !!response.data.data,
      hasVerses: !!response.data.data?.verses,
      versesCount: response.data.data?.verses?.length || 0
    });
    
    // If verses are requested and not included, fetch them separately
    if (includeVerses && response.data.data && !response.data.data.verses) {
      console.log("[QuranAPI] getSurahById - Chargement des versets séparément");
      const versesResponse = await this.getVerses(id);
      console.log("[QuranAPI] getSurahById - Versets chargés", {
        versesCount: versesResponse.data?.length || 0
      });
      if (response.data.data) {
        response.data.data.verses = versesResponse.data;
      }
    }
    
    console.log("[QuranAPI] getSurahById - Retour", {
      success: response.data.success,
      hasData: !!response.data.data,
      versesCount: response.data.data?.verses?.length || 0
    });
    
    return response.data;
  }

  /**
   * Get verses for a specific surah
   */
  async getVerses(surahId: number | string): Promise<ApiResponse<QuranVerse[]>> {
    const response = await apiClient.get<QuranVerse[]>(
      `/quran/surahs/${surahId}/verses`
    );
    return response;
  }

  /**
   * Get a specific verse
   */
  async getVerse(
    surahId: number | string,
    verseNumber: number
  ): Promise<ApiResponse<QuranVerse>> {
    const response = await apiClient.get<QuranVerse>(
      `/quran/surahs/${surahId}/verses/${verseNumber}`
    );
    return response;
  }

  /**
   * Search surahs
   */
  async searchSurahs(query: string): Promise<ApiResponse<Surah[]>> {
    return this.getSurahs({ search: query });
  }
}

export const quranApiService = new QuranService();

