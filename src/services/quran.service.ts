/**
 * Quran Service
 * Service for loading and managing Quran data from API
 */

import { quranApiService, Surah } from "./api.quran.service";
import { quranStructureService } from "./quran-structure.service";

export interface QuranCourse {
  surah: Surah;
  juz: number;
  hizb: number;
  unlockOrder: number;
  isLocked: boolean;
}

class QuranService {
  private cachedSurahs: Surah[] | null = null;

  /**
   * Get all surahs from API (ordered 114 to 1 for unlocking)
   */
  async getAllSurahs(): Promise<Surah[]> {
    console.log("[QuranService] getAllSurahs - Début");
    if (this.cachedSurahs) {
      console.log("[QuranService] getAllSurahs - Utilisation du cache", {
        count: this.cachedSurahs.length,
      });
      return this.cachedSurahs;
    }

    try {
      console.log("[QuranService] getAllSurahs - Appel API");
      const response = await quranApiService.getSurahs({
        sort_by: "number",
        sort_order: "desc",
      });
      console.log("[QuranService] getAllSurahs - Réponse API", {
        success: response.success,
        dataLength: Array.isArray(response.data) ? response.data.length : 0,
      });
      this.cachedSurahs = Array.isArray(response.data) ? response.data : [];
      console.log("[QuranService] getAllSurahs - Sourates chargées", {
        count: this.cachedSurahs.length,
      });
      if (this.cachedSurahs.length === 0) {
        console.warn("[QuranService] getAllSurahs - Aucune sourate trouvée!");
      }
      return this.cachedSurahs;
    } catch (error) {
      console.error("[QuranService] getAllSurahs - Erreur", error);
      return [];
    }
  }

  /**
   * Get a surah by ID or number
   */
  async getSurahById(id: number, includeVerses = false): Promise<Surah | undefined> {
    try {
      const response = await quranApiService.getSurahById(id, includeVerses);
      return response.data;
    } catch (error) {
      console.error("Error fetching surah:", error);
      return undefined;
    }
  }

  /**
   * Search surahs by name or translation
   */
  async searchSurahs(query: string): Promise<Surah[]> {
    try {
      const response = await quranApiService.searchSurahs(query);
      return response.data || [];
    } catch (error) {
      console.error("Error searching surahs:", error);
      return [];
    }
  }

  /**
   * Get courses organized by Juz and Hizb with lock status
   */
  async getCoursesByJuzHizb(lastMemorizedSurah: number = 114): Promise<Map<string, QuranCourse[]>> {
    console.log("[QuranService] getCoursesByJuzHizb - Début", { lastMemorizedSurah });
    const courses = new Map<string, QuranCourse[]>();
    const allSurahs = await this.getAllSurahs();
    console.log("[QuranService] getCoursesByJuzHizb - Sourates récupérées", {
      count: allSurahs.length,
    });

    if (allSurahs.length === 0) {
      console.error("[QuranService] getCoursesByJuzHizb - Aucune sourate disponible!");
      return courses;
    }

    // First pass: collect all surahs by Juz/Hizb
    for (const surah of allSurahs) {
      const juz = quranStructureService.getJuzForSurah(surah.number);
      const hizb = quranStructureService.getHizbForSurah(surah.number);
      const unlockOrder = quranStructureService.getUnlockOrder(surah.number);
      const key = `juz-${juz}-hizb-${hizb}`;

      if (!courses.has(key)) {
        courses.set(key, []);
      }

      const courseList = courses.get(key);
      if (courseList) {
        courseList.push({
          surah,
          juz,
          hizb,
          unlockOrder,
          isLocked: false, // Will be set in second pass
        });
      }
    }

    // Second pass: determine lock status at Hizb level
    // If a Hizb has at least one unlocked surah, all surahs in that Hizb are unlocked
    const lastUnlockOrder = quranStructureService.getUnlockOrder(lastMemorizedSurah);
    
    for (const [key, courseList] of courses.entries()) {
      const [, juzStr, , hizbStr] = key.split("-");
      const juz = Number(juzStr);
      const hizb = Number(hizbStr);
      const isHizb1Juz1 = juz === 1 && hizb === 1;
      
      // Check if at least one surah in this Hizb is unlocked
      const hasUnlockedSurah = courseList.some(course => {
        if (isHizb1Juz1) return true; // Hizb 1 du Juz 1 toujours débloqué
        return course.unlockOrder <= lastUnlockOrder;
      });
      
      // If Hizb is unlocked, all surahs in it are unlocked
      const isHizbUnlocked = isHizb1Juz1 || hasUnlockedSurah;
      
      console.log(`[QuranService] Hizb ${hizb} du Juz ${juz}: ${isHizbUnlocked ? 'DÉBLOQUÉ' : 'VERROUILLÉ'}`, {
        isHizb1Juz1,
        hasUnlockedSurah,
        surahsCount: courseList.length
      });
      
      // Update all surahs in this Hizb
      courseList.forEach(course => {
        course.isLocked = !isHizbUnlocked;
      });
    }

    // Trier les cours dans chaque groupe par unlockOrder
    for (const courseList of courses.values()) {
      courseList.sort((a, b) => a.unlockOrder - b.unlockOrder);
    }

    console.log("[QuranService] getCoursesByJuzHizb - Cours organisés", {
      totalGroups: courses.size,
      totalCourses: Array.from(courses.values()).reduce((sum, list) => sum + list.length, 0),
    });

    return courses;
  }

  /**
   * Get courses organized by Juz only (no Hizb grouping)
   * Sorted from 114 (An-Nas) to 1 (Al-Fatihah)
   */
  async getCoursesByJuz(lastMemorizedSurah: number = 114): Promise<Map<number, QuranCourse[]>> {
    console.log("[QuranService] getCoursesByJuz - Début", { lastMemorizedSurah });
    const courses = new Map<number, QuranCourse[]>();
    const allSurahs = await this.getAllSurahs();
    console.log("[QuranService] getCoursesByJuz - Sourates récupérées", {
      count: allSurahs.length,
    });

    if (allSurahs.length === 0) {
      console.error("[QuranService] getCoursesByJuz - Aucune sourate disponible!");
      return courses;
    }

    // Collect all surahs by Juz
    for (const surah of allSurahs) {
      const juz = quranStructureService.getJuzForSurah(surah.number);
      const unlockOrder = quranStructureService.getUnlockOrder(surah.number);
      const lastUnlockOrder = quranStructureService.getUnlockOrder(lastMemorizedSurah);
      
      // Sourate 114 (An-Nas) is always unlocked
      const isAnNas = surah.number === 114;
      const isLocked = !isAnNas && unlockOrder > lastUnlockOrder;

      if (!courses.has(juz)) {
        courses.set(juz, []);
      }

      const courseList = courses.get(juz);
      if (courseList) {
        courseList.push({
          surah,
          juz,
          hizb: 0, // Not used anymore
          unlockOrder,
          isLocked,
        });
      }
    }

    // Sort surahs within each Juz from 114 to 1 (reverse order)
    for (const [, courseList] of courses.entries()) {
      courseList.sort((a, b) => b.surah.number - a.surah.number);
    }

    return courses;
  }

  /**
   * Construire la cle localStorage specifique a l'utilisateur connecte.
   * Format : quran_assessment_{userId}
   * Si aucun utilisateur n'est connecte, retourne la cle generique.
   */
  private getAssessmentKey(): string {
    try {
      const userData = localStorage.getItem("user_data");
      if (userData) {
        const parsed = JSON.parse(userData);
        if (parsed?.id) {
          return `quran_assessment_${parsed.id}`;
        }
      }
    } catch { /* cle generique si erreur */ }
    return "quran_assessment";
  }

  /**
   * Verifier si l'utilisateur connecte a deja passe l'evaluation.
   */
  hasCompletedAssessment(): boolean {
    const key = this.getAssessmentKey();
    return localStorage.getItem(key) !== null;
  }

  /**
   * Sauvegarder le resultat de l'evaluation pour l'utilisateur connecte.
   */
  saveAssessment(data: Record<string, unknown>): void {
    const key = this.getAssessmentKey();
    localStorage.setItem(key, JSON.stringify(data));
  }

  /**
   * Recuperer le numero de la derniere sourate memorisee
   * depuis l'evaluation de l'utilisateur connecte.
   */
  getLastMemorizedSurah(): number {
    const key = this.getAssessmentKey();
    const assessment = localStorage.getItem(key);
    if (assessment) {
      try {
        const data = JSON.parse(assessment) as { lastMemorizedSurah?: number };
        return data.lastMemorizedSurah || 114;
      } catch {
        return 114;
      }
    }
    return 114;
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cachedSurahs = null;
  }
}

export const quranService = new QuranService();

