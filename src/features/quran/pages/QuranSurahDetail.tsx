/**
 * Quran Surah Detail Page — Mushaf Style
 * Affichage style Mushaf traditionnel avec cadre ornemental,
 * texte continu justifié RTL et séparateurs de versets authentiques.
 */

import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Lock, Unlock, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { quranApiService, Surah, QuranVerse } from "@/services/api.quran.service";
import { quranStructureService } from "@/services/quran-structure.service";
import { quranService } from "@/services/quran.service";
import { ROUTES } from "@/config/routes";
import { useToast } from "@/hooks/use-toast";
import { useCurrentUser, isAuthenticated } from "@/hooks/useCurrentUser";
import { useState, useEffect, useRef, useCallback } from "react";

/** Convert Latin digits to Arabic-Indic numerals (١٢٣) */
const toArabicNumeral = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => arabicDigits[parseInt(d)] || d)
    .join('');
};

type FontSize = 'sm' | 'md' | 'lg';

const QuranSurahDetail = () => {
  const { surahId } = useParams<{ surahId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const authenticated = isAuthenticated();
  const currentUser = useCurrentUser();
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);
  const [fontSize, setFontSize] = useState<FontSize>('md');
  const [showTranslation, setShowTranslation] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(true);
  const toolbarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-hide toolbar after 4 seconds of inactivity
  const resetToolbarTimer = useCallback(() => {
    setToolbarVisible(true);
    if (toolbarTimerRef.current) clearTimeout(toolbarTimerRef.current);
    toolbarTimerRef.current = setTimeout(() => setToolbarVisible(false), 4000);
  }, []);

  useEffect(() => {
    resetToolbarTimer();
    const handleInteraction = () => resetToolbarTimer();
    window.addEventListener('scroll', handleInteraction, { passive: true });
    window.addEventListener('pointerdown', handleInteraction);
    return () => {
      if (toolbarTimerRef.current) clearTimeout(toolbarTimerRef.current);
      window.removeEventListener('scroll', handleInteraction);
      window.removeEventListener('pointerdown', handleInteraction);
    };
  }, [resetToolbarTimer]);

  const surahNumber = surahId ? Number(surahId) : null;

  // Get last memorized surah to check if this one is locked
  const lastMemorizedSurah = quranService.getLastMemorizedSurah();

  // Check if surah is in Hizb 1 of Juz 1 (always unlocked)
  const juz = surahNumber ? quranStructureService.getJuzForSurah(surahNumber) : 0;
  const hizb = surahNumber ? quranStructureService.getHizbForSurah(surahNumber) : 0;
  const isHizb1Juz1 = juz === 1 && hizb === 1;

  // Check if the entire Hizb is unlocked by checking all surahs in this Hizb
  const unlockOrder = surahNumber ? quranStructureService.getUnlockOrder(surahNumber) : 0;
  const lastUnlockOrder = quranStructureService.getUnlockOrder(lastMemorizedSurah);

  // Get all courses to check Hizb unlock status
  const { data: coursesByJuzHizb, isLoading: isLoadingHizbCheck } = useQuery({
    queryKey: ["quran-courses-check", lastMemorizedSurah],
    queryFn: async () => {
      return await quranService.getCoursesByJuzHizb(lastMemorizedSurah);
    },
    staleTime: 60_000,
  });

  // Check if this Hizb is unlocked
  // A Hizb is unlocked if at least one surah in it has unlockOrder <= lastUnlockOrder
  // This matches the logic in quran.service.ts
  let isHizbUnlocked = isHizb1Juz1; // Hizb 1 du Juz 1 toujours débloqué

  if (!isHizbUnlocked && surahNumber) {
    if (coursesByJuzHizb) {
      // Use the courses data to check Hizb status (this is the source of truth)
      const hizbKey = `juz-${juz}-hizb-${hizb}`;
      const hizbCourses = coursesByJuzHizb.get(hizbKey);
      if (hizbCourses && hizbCourses.length > 0) {
        isHizbUnlocked = hizbCourses.some(course => !course.isLocked);
      } else {
        isHizbUnlocked = unlockOrder <= lastUnlockOrder;
      }
    } else if (!isLoadingHizbCheck) {
      isHizbUnlocked = unlockOrder <= lastUnlockOrder;
    } else {
      // While loading, assume unlocked to avoid blocking (will be corrected when data loads)
      isHizbUnlocked = unlockOrder <= lastUnlockOrder;
    }
  }

  // La sourate est débloquée si son Hizb est déverrouillé
  const isLocked = !isHizbUnlocked;

  // Load surah with verses
  // For Hizb 1 of Juz 1 (surah 1), always load immediately (always unlocked)
  // For others, wait for Hizb check to complete before deciding
  const shouldLoadSurah = !!surahNumber && (
    isHizb1Juz1 || // Always load for Hizb 1 of Juz 1 (surah 1)
    (!isLoadingHizbCheck && !isLocked) // For others, wait for check and ensure not locked
  );

  const { data: surahResponse, isLoading: isLoadingSurah, error: surahError } = useQuery({
    queryKey: ["quran-surah", surahId],
    queryFn: async () => {
      if (!surahNumber) throw new Error("Surah ID is required");
      const response = await quranApiService.getSurahById(surahNumber, true);
      if (!response.success || !response.data) {
        throw new Error(response.message || "Aucune donnée reçue de l'API");
      }
      return response.data;
    },
    enabled: shouldLoadSurah,
    retry: 2,
    staleTime: 5 * 60_000,
  });

  // Load verses separately if not included in surah response
  const { data: versesResponse, isLoading: isLoadingVerses } = useQuery({
    queryKey: ["quran-verses", surahId],
    queryFn: async () => {
      if (!surahNumber) throw new Error("Surah ID is required");
      const response = await quranApiService.getVerses(surahNumber);
      return response.data;
    },
    enabled: shouldLoadSurah && !!surahResponse && !surahResponse.verses,
    staleTime: 5 * 60_000,
  });

  const surah = surahResponse;
  const verses = surah?.verses || versesResponse || [];

  // Show loading state while checking Hizb status or loading surah
  if (isLoadingHizbCheck && !isHizb1Juz1) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Vérification du déverrouillage...</p>
        </div>
      </div>
    );
  }

  if (isLoadingSurah) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Chargement de la sourate...</p>
        </div>
      </div>
    );
  }

  if (surahError) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
            <Card className="text-center py-12">
              <CardContent>
                <h2 className="text-2xl font-serif font-bold mb-2">Erreur de chargement</h2>
                <p className="text-muted-foreground mb-6">
                  Impossible de charger la sourate. Veuillez réessayer.
                </p>
                <Link to={ROUTES.QURAN_COURSES}>
                  <Button variant="outline">Retour aux cours Al Quran</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-serif font-bold mb-2">Sourate verrouillée</h2>
                <p className="text-muted-foreground mb-6">
                  Vous devez mémoriser les sourates précédentes pour débloquer celle-ci.
                </p>
                <Link to={ROUTES.QURAN_COURSES}>
                  <Button variant="outline">Retour aux cours Al Quran</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!surah) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold mb-4">Sourate non trouvée</h1>
          <Link to={ROUTES.QURAN_COURSES}>
            <Button>Retour aux cours Al Quran</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Use the juz and hizb already calculated above, or recalculate if surah is now available
  const surahJuz = surah ? quranStructureService.getJuzForSurah(surah.number) : juz;
  const surahHizb = surah ? quranStructureService.getHizbForSurah(surah.number) : hizb;

  // Pagination / Chunking Logic
  // Ensure we have a valid number, default to 5
  const rawPreference = currentUser?.verses_per_session;
  const chunkSize = (typeof rawPreference === 'number' && rawPreference > 0) ? rawPreference : 5;

  const totalVerses = verses.length;
  const totalChunks = Math.ceil(totalVerses / chunkSize);

  const startVerseIndex = currentChunkIndex * chunkSize;
  const endVerseIndex = Math.min(startVerseIndex + chunkSize, totalVerses);
  const displayedVerses = verses.slice(startVerseIndex, endVerseIndex);

  const handleNextChunk = () => {
    if (currentChunkIndex < totalChunks - 1) {
      setCurrentChunkIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevChunk = () => {
    if (currentChunkIndex > 0) {
      setCurrentChunkIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Check if Bismillah should be shown (skip for Al-Fatiha surah 1 and At-Tawbah surah 9)
  const showBismillah = surah ? surah.number !== 1 && surah.number !== 9 : true;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-32">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          {/* Compact header with back button and badges */}
          <div className="mb-6">
            <Link to={ROUTES.QURAN_COURSES}>
              <Button variant="ghost" className="mb-3 gap-2 text-sm">
                <ArrowLeft className="w-4 h-4" />
                Retour
              </Button>
            </Link>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">Sourate {surah.number}</Badge>
              <Badge variant="secondary">Juz {surahJuz} • Hizb {surahHizb}</Badge>
              <Badge variant={surah.type === "meccan" ? "default" : "outline"}>
                {surah.type === "meccan" ? "Mecquoise" : "Médinoise"}
              </Badge>
              <span className="text-xs text-muted-foreground ml-auto">
                {surah.total_verses} verset{surah.total_verses > 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* ═══ Mushaf Frame ═══ */}
          {isLoadingVerses ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="mushaf-frame islamic-pattern">
              {/* Surah cartouche */}
              <div className="mushaf-surah-header">
                <span className="surah-name-ar">{surah.name}</span>
                <span className="surah-name-latin">{surah.transliteration}</span>
              </div>

              {/* Ornamental Bismillah */}
              {showBismillah && (
                <div className="mushaf-bismillah">
                  <span className="mushaf-ornament">❁</span>
                  <span className="bismillah-text">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>
                  <span className="mushaf-ornament">❁</span>
                </div>
              )}

              {/* Verse display — single-verse card vs continuous Mushaf book */}
              {chunkSize === 1 ? (
                /* Single-verse memorization mode — centered card */
                displayedVerses.map((verse: QuranVerse) => (
                  <div key={verse.id} className="py-8 text-center">
                    <p
                      className={`font-arabic-mushaf mushaf-font-${fontSize}`}
                      dir="rtl"
                      style={{ textAlignLast: 'center', lineHeight: 3 }}
                    >
                      {verse.text}
                      <span className="verse-end-mark">
                        {' '}﴿{toArabicNumeral(verse.verse_number)}﴾
                      </span>
                    </p>
                  </div>
                ))
              ) : (
                /* Multi-verse Mushaf mode — continuous flowing book text */
                <div className={`font-arabic-mushaf mushaf-font-${fontSize}`} dir="rtl">
                  {displayedVerses.map((verse: QuranVerse) => (
                    <span key={verse.id}>
                      <span className="mushaf-verse-text">{verse.text}</span>
                      <span className="verse-end-mark">
                        {' '}﴿{toArabicNumeral(verse.verse_number)}﴾{' '}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              {/* Translation section (togglable) */}
              {showTranslation && displayedVerses.length > 0 && (
                <div className="mt-8 pt-6 border-t border-dashed" style={{ borderColor: '#D4AF37' }}>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-4 text-center uppercase tracking-wider">
                    Traduction
                  </h3>
                  <div className="space-y-3">
                    {displayedVerses.map((verse: QuranVerse) => (
                      <div key={`tr-${verse.id}`} className="flex gap-3 text-sm leading-relaxed">
                        <span className="text-xs font-mono text-muted-foreground mt-0.5 shrink-0">
                          {verse.verse_number}.
                        </span>
                        <p className="text-muted-foreground">{verse.translation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions row */}
          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Unlock className="w-4 h-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Sourate débloquée</span>
            </div>
            {authenticated && (
              <Button
                onClick={() => {
                  toast({
                    title: "Mémorisation",
                    description: "Fonctionnalité de suivi de mémorisation à venir...",
                  });
                }}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Marquer comme mémorisée
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* ═══ Floating Toolbar ═══ */}
      <div className={`mushaf-toolbar ${!toolbarVisible ? 'toolbar-hidden' : ''}`}>
        {/* Pagination */}
        {totalChunks > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevChunk}
              disabled={currentChunkIndex === 0}
              className="h-8 w-8 rounded-full"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {currentChunkIndex + 1}/{totalChunks}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextChunk}
              disabled={currentChunkIndex === totalChunks - 1}
              className="h-8 w-8 rounded-full"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <div className="toolbar-separator" />
          </>
        )}

        {/* Translation toggle */}
        <Button
          variant={showTranslation ? "default" : "ghost"}
          size="sm"
          onClick={() => setShowTranslation(!showTranslation)}
          className="h-8 rounded-full text-xs px-3"
        >
          Trad.
        </Button>

        <div className="toolbar-separator" />

        {/* Font size controls */}
        <button
          className={`font-size-btn ${fontSize === 'sm' ? 'active' : ''}`}
          onClick={() => setFontSize('sm')}
          title="Petite taille"
        >
          <span style={{ fontSize: '0.65rem' }}>ع</span>
        </button>
        <button
          className={`font-size-btn ${fontSize === 'md' ? 'active' : ''}`}
          onClick={() => setFontSize('md')}
          title="Taille moyenne"
        >
          <span style={{ fontSize: '0.8rem' }}>ع</span>
        </button>
        <button
          className={`font-size-btn ${fontSize === 'lg' ? 'active' : ''}`}
          onClick={() => setFontSize('lg')}
          title="Grande taille"
        >
          <span style={{ fontSize: '1rem' }}>ع</span>
        </button>
      </div>

      <Footer />
    </div>
  );
};

export default QuranSurahDetail;

