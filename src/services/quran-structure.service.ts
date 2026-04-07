/**
 * Quran Structure Service
 * Service for organizing Quran by Juz and Hizb
 */

export interface SurahWithStructure {
  surahId: number;
  juz: number;
  hizb: number;
  unlockOrder: number; // Ordre de déblocage (114 = premier, 1 = dernier)
}

class QuranStructureService {
  /**
   * Get Juz for a surah (approximatif basé sur la structure standard)
   */
  getJuzForSurah(surahId: number): number {
    // Mapping simplifié basé sur les divisions standard du Coran
    // Trié par ordre décroissant pour éviter les chevauchements
    const juzRanges: Array<{ start: number; end: number; juz: number }> = [
      { start: 78, end: 114, juz: 30 }, // Juz Amma
      { start: 67, end: 77, juz: 29 },
      { start: 58, end: 66, juz: 28 },
      { start: 51, end: 57, juz: 27 },
      { start: 46, end: 50, juz: 26 },
      { start: 41, end: 45, juz: 25 },
      { start: 39, end: 40, juz: 24 },
      { start: 36, end: 38, juz: 23 },
      { start: 33, end: 35, juz: 22 },
      { start: 29, end: 32, juz: 21 },
      { start: 27, end: 28, juz: 20 },
      { start: 25, end: 26, juz: 19 },
      { start: 23, end: 24, juz: 18 },
      { start: 21, end: 22, juz: 17 },
      { start: 18, end: 20, juz: 16 },
      { start: 17, end: 17, juz: 15 },
      { start: 15, end: 16, juz: 14 },
      { start: 12, end: 14, juz: 13 }, // Note: 14 est dans Juz 13, pas 1
      { start: 11, end: 11, juz: 12 },
      { start: 9, end: 10, juz: 11 },
      { start: 8, end: 8, juz: 10 },
      { start: 7, end: 7, juz: 9 },
      { start: 6, end: 6, juz: 8 },
      { start: 5, end: 5, juz: 7 },
      { start: 4, end: 4, juz: 6 },
      { start: 3, end: 3, juz: 5 },
      { start: 2, end: 2, juz: 2 },
      { start: 1, end: 1, juz: 1 },
    ];

    // Parcourir dans l'ordre pour trouver le premier match
    for (const range of juzRanges) {
      if (surahId >= range.start && surahId <= range.end) {
        return range.juz;
      }
    }

    return 1; // Par défaut
  }

  /**
   * Get Hizb for a surah (chaque Juz a 2 Hizb)
   */
  getHizbForSurah(surahId: number): number {
    const juz = this.getJuzForSurah(surahId);
    
    // Pour Juz 1 (sourate 1-2), Hizb 1 = sourate 1, Hizb 2 = sourate 2
    if (juz === 1) {
      return surahId === 1 ? 1 : 2;
    }
    
    // Pour Juz 30 (78-114), Hizb 1 = 78-96, Hizb 2 = 97-114
    if (juz === 30) {
      return surahId <= 96 ? 1 : 2;
    }
    
    // Pour les autres Juz, on divise approximativement
    // Les sourates de la première moitié du Juz = Hizb 1, deuxième moitié = Hizb 2
    // Utiliser le numéro de sourate pour déterminer (approximation)
    return surahId % 2 === 0 ? 2 : 1;
  }

  /**
   * Get unlock order (114 = premier à débloquer, 1 = dernier)
   */
  getUnlockOrder(surahId: number): number {
    return 115 - surahId;
  }

  /**
   * Organize surahs by Juz and Hizb (reverse order: 114 to 1)
   */
  organizeSurahsByJuzHizb(surahIds: number[]): Map<string, SurahWithStructure[]> {
    const map = new Map<string, SurahWithStructure[]>();
    
    // Trier par ordre décroissant (114 -> 1)
    const sortedSurahs = [...surahIds].sort((a, b) => b - a);
    
    for (const surahId of sortedSurahs) {
      const juz = this.getJuzForSurah(surahId);
      const hizb = this.getHizbForSurah(surahId);
      const key = `juz-${juz}-hizb-${hizb}`;
      
      if (!map.has(key)) {
        map.set(key, []);
      }
      
      const courseList = map.get(key);
      if (courseList) {
        courseList.push({
          surahId,
          juz,
          hizb,
          unlockOrder: this.getUnlockOrder(surahId),
        });
      }
    }
    
    return map;
  }
}

export const quranStructureService = new QuranStructureService();
