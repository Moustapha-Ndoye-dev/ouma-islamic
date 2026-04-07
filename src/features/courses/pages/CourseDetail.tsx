import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, User, Star, Clock, BarChart, Loader2, BookMarked, Play, Pause, Lock, CheckCircle2, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import VideoPlayer from "../components/VideoPlayer";
import LessonList from "../components/LessonList";
import { courseService } from "@/services/api.course.service";
import { lessonService } from "@/services/api.lesson.service";
import { enrollmentService } from "@/services/api.enrollment.service";
import { quranApiService, Surah, QuranVerse } from "@/services/api.quran.service";
import { quranStructureService } from "@/services/quran-structure.service";
import { quranVerseProgressService, QuranVerseProgress } from "@/services/api.quran-verse-progress.service";
import { elevenLabsService } from "@/services/elevenlabs.service";
import { isAuthenticated, useCurrentUser } from "@/hooks/useCurrentUser";
import { useToast } from "@/hooks/use-toast";
import { ROUTES } from "@/config/routes";
import { Progress } from "@/components/ui/progress";
import type { Lesson as ApiLesson } from "@/services/api.lesson.service";

/** Convert Latin digits to Arabic-Indic numerals (١٢٣) */
const toArabicNumeral = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => arabicDigits[parseInt(d)] || d)
    .join('');
};

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const authenticated = isAuthenticated();
  const currentUser = useCurrentUser();

  const courseId = id ? Number(id) : null;

  // Load course
  const { data: courseResponse, isLoading: isLoadingCourse } = useQuery({
    queryKey: ["course", id],
    queryFn: () => courseService.getCourse(courseId!),
    enabled: !!courseId,
    staleTime: 60_000,
  });

  // Load lessons for this course
  const { data: lessonsResponse, isLoading: isLoadingLessons } = useQuery({
    queryKey: ["lessons", id],
    queryFn: () => lessonService.getLessons(courseId!),
    enabled: !!courseId,
    staleTime: 60_000,
  });

  // Check if user is enrolled
  const { data: enrollmentsResponse } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
    enabled: authenticated,
    staleTime: 30_000,
  });

  const course = courseResponse?.data;
  const lessons = lessonsResponse?.data || [];
  const enrollments = enrollmentsResponse?.data || [];
  const isEnrolled = courseId ? enrollments.some((e) => e.course_id === courseId && e.status === "active") : false;

  // TOUS LES HOOKS DOIVENT ÊTRE AVANT LES RETURNS CONDITIONNELS
  const [playingVerse, setPlayingVerse] = useState<number | null>(null);
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0);

  // Check if this is a Quran course (has surah_id)
  const isQuranCourse = !!course?.surah_id;
  const surahId = course?.surah_id;

  // Load surah and verses for Quran courses
  const { data: surahResponse, isLoading: isLoadingSurah } = useQuery({
    queryKey: ["surah", surahId],
    queryFn: () => quranApiService.getSurahById(surahId!),
    enabled: isQuranCourse && !!surahId,
    staleTime: 5 * 60_000,
  });

  const { data: versesResponse, isLoading: isLoadingVerses } = useQuery({
    queryKey: ["quran-verses", surahId],
    queryFn: () => quranApiService.getVerses(surahId!),
    enabled: isQuranCourse && !!surahId,
    staleTime: 5 * 60_000,
  });

  const surah = surahResponse?.data;
  const verses = versesResponse?.data || [];

  // Load Quran verse progress for the current user and surah
  const { data: quranVerseProgressResponse, isLoading: isLoadingVerseProgress } = useQuery({
    queryKey: ["quran-verse-progress", surahId, authenticated],
    queryFn: () => quranVerseProgressService.getProgressBySurah(surahId!),
    enabled: isQuranCourse && !!surahId && authenticated,
    staleTime: 15_000,
  });

  const quranVerseProgress = quranVerseProgressResponse?.data || [];

  // Create a map of verse_id -> progress for quick lookup
  const verseProgressMap = new Map<number, QuranVerseProgress>();
  quranVerseProgress.forEach((progress) => {
    verseProgressMap.set(progress.verse_id, progress);
  });

  // Determine last memorized verse for progressive unlocking
  const lastMemorizedVerseNumber = isEnrolled && quranVerseProgress.length > 0
    ? quranVerseProgress
      .filter(p => p.is_memorized)
      .sort((a, b) => (b.verse?.verse_number || 0) - (a.verse?.verse_number || 0))
      .at(0)?.verse?.verse_number || 0
    : 0;

  const isVerseLocked = (verseNumber: number) => {
    if (verseNumber === 1) return false; // First verse is always unlocked
    return verseNumber > lastMemorizedVerseNumber + 1;
  };

  // Check if a verse is memorized
  const isVerseMemorized = (verseId: number): boolean => {
    const progress = verseProgressMap.get(verseId);
    return progress?.is_memorized === true;
  };

  const [currentLesson, setCurrentLesson] = useState<ApiLesson | null>(null);

  // Initialiser currentLesson après que lessons soit chargé
  useEffect(() => {
    if (lessons.length > 0 && !currentLesson) {
      setCurrentLesson(lessons.find((l) => !l.is_locked) || lessons[0] || null);
    }
  }, [lessons, currentLesson]);

  // Enroll mutation
  const enrollMutation = useMutation({
    mutationFn: () => {
      if (!courseId) throw new Error("Course ID is required");
      return courseService.enrollInCourse(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast({
        title: "Succès",
        description: "Vous êtes maintenant inscrit à ce cours.",
      });
      navigate(ROUTES.STUDENT_ENROLLMENTS);
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'inscription.",
        variant: "destructive",
      });
    },
  });

  // Mark verse as memorized mutation with optimistic update
  const memorizeMutation = useMutation({
    mutationFn: (verseId: number) => quranVerseProgressService.markAsMemorized(verseId),
    onMutate: async (verseId: number) => {
      await queryClient.cancelQueries({ queryKey: ["quran-verse-progress", surahId, authenticated] });
      const previousData = queryClient.getQueryData(["quran-verse-progress", surahId, authenticated]);

      queryClient.setQueryData(
        ["quran-verse-progress", surahId, authenticated],
        (old: any) => {
          if (!old?.data) return old;
          const existing = old.data.find((p: QuranVerseProgress) => p.verse_id === verseId);
          if (existing) {
            return {
              ...old,
              data: old.data.map((p: QuranVerseProgress) =>
                p.verse_id === verseId ? { ...p, is_memorized: true } : p
              ),
            };
          }
          return {
            ...old,
            data: [...old.data, { verse_id: verseId, is_memorized: true, is_recited: false, attempts: 1 }],
          };
        }
      );
      return { previousData };
    },
    onError: (error: Error, _verseId, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["quran-verse-progress", surahId, authenticated], context.previousData);
      }
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la mémorisation.",
        variant: "destructive",
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Excellent !",
        description: response.message || "Verset marqué comme mémorisé. Le verset suivant est maintenant déverrouillé !",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["quran-verse-progress", surahId, authenticated] });
      queryClient.invalidateQueries({ queryKey: ["quran-stats"] });
    },
  });

  const handleEnroll = () => {
    if (!authenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (!courseId) {
      toast({
        title: "Erreur",
        description: "ID du cours manquant.",
        variant: "destructive",
      });
      return;
    }
    enrollMutation.mutate();
  };

  const handleMemorize = (verseId: number) => {
    memorizeMutation.mutate(verseId);
  };

  // Show tutor even while loading
  if (isLoadingCourse || isLoadingLessons) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-20 pb-16">
          <div className="container mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-center min-h-[60vh]">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold mb-4">Cours non trouvé</h1>
          <Link to="/">
            <Button>Retour à l'accueil</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Calculate progress (this would come from lesson progress API)
  const completedLessons = 0;

  // Handle verse play/pause with Eleven Labs
  const handlePlayVerse = async (verseNumber: number, verseText: string, verseTranslation?: string) => {
    if (playingVerse === verseNumber) {
      setPlayingVerse(null);
      return;
    }

    setPlayingVerse(verseNumber);

    // Lire le verset avec Eleven Labs - optimisé pour la prononciation arabe
    if (elevenLabsService.isConfigured()) {
      try {
        toast({
          title: "Lecture en cours",
          description: `Lecture du verset ${verseNumber} en arabe...`,
        });

        // Utiliser la méthode spécialisée pour le Coran avec prononciation optimisée
        // Cette méthode nettoie le texte et utilise des paramètres optimaux pour l'arabe
        const audio = await elevenLabsService.speakQuranVerse(verseText, verseTranslation);

        audio.addEventListener("ended", () => {
          setPlayingVerse(null);
        });

        audio.addEventListener("error", () => {
          setPlayingVerse(null);
          toast({
            title: "Erreur",
            description: "Erreur lors de la lecture audio.",
            variant: "destructive",
          });
        });

        await audio.play();
      } catch (error: unknown) {
        console.error("Erreur lors de la lecture du verset:", error);
        setPlayingVerse(null);

        let errorMessage = "Impossible de lire le verset.";
        if (error instanceof Error) {
          // Extraire le message d'erreur sans le préfixe "Erreur Eleven Labs: "
          errorMessage = error.message.replace(/^Erreur Eleven Labs: /, "");

          // Messages plus conviviaux pour l'utilisateur
          if (errorMessage.includes("connexion") || errorMessage.includes("internet")) {
            errorMessage = "Problème de connexion. Vérifiez votre connexion internet et réessayez.";
          } else if (errorMessage.includes("Clé API")) {
            errorMessage = "Configuration de la synthèse vocale incorrecte. Contactez le support.";
          }
        }

        toast({
          title: "Erreur de lecture",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Service non disponible",
        description: "La synthèse vocale n'est pas configurée.",
        variant: "destructive",
      });
      setPlayingVerse(null);
    }
  };

  // Get Juz and Hizb for Quran courses
  const surahJuz = surah ? quranStructureService.getJuzForSurah(surah.number) : null;
  const surahHizb = surah ? quranStructureService.getHizbForSurah(surah.number) : null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20 pb-16">
        {/* Breadcrumb */}
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4">
          <Link
            to="/#cours"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux cours
          </Link>
        </div>

        <div className="container mx-auto px-3 sm:px-6 lg:px-8">
          {isQuranCourse ? (
            // Quran Course Layout
            <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">

              {/* Surah Header */}
              {isLoadingSurah ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : surah ? (
                <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20 shadow-lg">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4 flex-wrap">
                      <Badge variant="outline" className="font-mono text-xs sm:text-base px-2 sm:px-3 py-0.5 sm:py-1">Sourate {surah.number}</Badge>
                      {surahJuz && surahHizb && (
                        <Badge variant="secondary" className="text-xs sm:text-base px-2 sm:px-3 py-0.5 sm:py-1">Juz {surahJuz} • Hizb {surahHizb}</Badge>
                      )}
                      <Badge variant={surah.type === "meccan" ? "default" : "outline"} className="text-xs sm:text-base px-2 sm:px-3 py-0.5 sm:py-1">
                        {surah.type === "meccan" ? "Mecquoise" : "Médinoise"}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl sm:text-4xl md:text-5xl font-serif font-bold mb-2 sm:mb-3 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                      {surah.transliteration}
                    </CardTitle>
                    <CardDescription className="text-lg sm:text-2xl font-semibold mb-1 sm:mb-2">
                      {surah.translation}
                    </CardDescription>
                    <p className="text-base sm:text-xl text-muted-foreground font-medium mb-3 sm:mb-4">
                      {surah.name}
                    </p>
                    <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                      <span className="font-medium">
                        {surah.total_verses} verset{surah.total_verses > 1 ? "s" : ""}
                      </span>
                      {isEnrolled && (
                        <span className="text-primary font-semibold">
                          {quranVerseProgress.filter(p => p.is_memorized).length} / {surah.total_verses} mémorisés
                        </span>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              ) : null}

              {/* Verses */}
              {isLoadingVerses ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (() => {
                const totalVerses = verses.length;
                const showBismillah = surah ? surah.number !== 1 && surah.number !== 9 : true;

                // Check if the ENTIRE surah is memorized → full book mode
                const isSurahCompleted = totalVerses > 0 && verses.every((v: QuranVerse) => isVerseMemorized(v.id));

                // In completed mode: show generous pages (20 verses per page)
                // In learning mode: use verses_per_session preference
                const BOOK_PAGE_SIZE = 20;
                const rawPreference = currentUser?.verses_per_session;
                const chunkSize = isSurahCompleted
                  ? BOOK_PAGE_SIZE
                  : (typeof rawPreference === 'number' && rawPreference > 0) ? rawPreference : 5;

                const totalChunks = Math.ceil(totalVerses / chunkSize);
                // Clamp index if it exceeds available chunks (e.g. mode switch)
                const safeChunkIndex = Math.min(currentChunkIndex, totalChunks - 1);
                const startIdx = safeChunkIndex * chunkSize;
                const endIdx = Math.min(startIdx + chunkSize, totalVerses);
                const displayedVerses = verses.slice(startIdx, endIdx);
                const allChunkMemorized = displayedVerses.every((v: QuranVerse) => isVerseMemorized(v.id));
                const isLastChunk = currentChunkIndex === totalChunks - 1;

                // Next page is locked if current page isn't fully memorized (learning mode only)
                const isNextPageLocked = !isSurahCompleted && !allChunkMemorized;

                return chunkSize === 1 ? (
                  /* ─── Single-verse card mode ─── */
                  <div className="space-y-6">
                    {displayedVerses.map((verse: QuranVerse) => {
                      const locked = isVerseLocked(verse.verse_number);
                      const memorized = isVerseMemorized(verse.id);
                      return (
                        <Card
                          key={verse.id}
                          className={`transition-all duration-300 ${locked
                            ? 'opacity-50 blur-sm pointer-events-none border-l-4 border-l-muted'
                            : memorized
                              ? 'border-l-4 border-l-green-500 bg-green-50/50 dark:bg-green-950/20 shadow-lg'
                              : 'border-l-4 border-l-primary/30 hover:shadow-xl hover:scale-[1.01]'
                            }`}
                        >
                          <CardHeader className="p-3 sm:pb-3">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
                              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                <Badge variant={memorized ? 'default' : 'outline'} className={`font-mono text-xs sm:text-sm ${memorized ? 'bg-green-500' : ''}`}>
                                  {memorized && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                  Verset {verse.verse_number}
                                </Badge>
                                {locked && <Badge variant="secondary" className="gap-1 text-xs"><Lock className="w-3 h-3" /> <span className="hidden sm:inline">Verrouillé</span></Badge>}
                                {memorized && <Badge variant="default" className="bg-green-500 gap-1 text-xs"><CheckCircle2 className="w-3 h-3" /> <span className="hidden sm:inline">Mémorisé</span></Badge>}
                              </div>
                              {!locked && (
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="sm" onClick={() => handlePlayVerse(verse.verse_number, verse.text, verse.translation)} disabled={playingVerse === verse.verse_number} className="gap-1 sm:gap-2 px-2 sm:px-3">
                                    {playingVerse === verse.verse_number ? (<><Loader2 className="w-4 h-4 animate-spin" /> <span className="hidden sm:inline">Lecture...</span></>) : (<><Play className="w-4 h-4" /> <span className="hidden sm:inline">Écouter</span></>)}
                                  </Button>
                                  {memorized ? (
                                    <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-green-500/10 text-green-700 dark:text-green-400 rounded-md border border-green-500/20">
                                      <CheckCircle2 className="w-4 h-4" /><span className="text-xs sm:text-sm font-medium hidden sm:inline">Verset mémorisé</span>
                                    </div>
                                  ) : (
                                    <Button size="sm" onClick={() => handleMemorize(verse.id)} disabled={memorizeMutation.isPending} className="gap-1 sm:gap-2 px-2 sm:px-3 text-xs sm:text-sm">
                                      {memorizeMutation.isPending ? (<><Loader2 className="w-4 h-4 animate-spin" /> <span className="hidden sm:inline">Enregistrement...</span></>) : (<><CheckCircle2 className="w-4 h-4" /> <span className="hidden sm:inline">J'ai mémorisé</span></>)}
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-6 pt-0">
                            <div className="text-right" dir="rtl">
                              <p className="text-xl sm:text-2xl md:text-3xl font-arabic leading-relaxed text-foreground">{verse.text}</p>
                            </div>
                            <div className="pt-3 sm:pt-4 border-t border-border bg-muted/30 rounded-lg p-3 sm:p-4">
                              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">{verse.translation}</p>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                    {/* Pagination for single-verse mode */}
                    {totalChunks > 1 && (
                      <div className="flex items-center justify-center gap-4 pt-4">
                        <Button variant="outline" size="sm" onClick={() => { setCurrentChunkIndex(i => Math.max(0, i - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} disabled={currentChunkIndex === 0} className="gap-2">
                          <ChevronLeft className="w-4 h-4" /> Précédent
                        </Button>
                        <span className="text-sm text-muted-foreground">{currentChunkIndex + 1} / {totalChunks}</span>
                        <Button variant="outline" size="sm" onClick={() => { setCurrentChunkIndex(i => Math.min(totalChunks - 1, i + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} disabled={currentChunkIndex === totalChunks - 1} className="gap-2">
                          Suivant <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ─── Multi-verse Mushaf mode ─── */
                  <div className="space-y-4 sm:space-y-6">
                    {/* Completion banner */}
                    {isSurahCompleted && (
                      <div className="flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-teal-500/10 border border-green-500/20 rounded-xl">
                        <Sparkles className="w-5 sm:w-6 h-5 sm:h-6 text-green-500" />
                        <div className="text-center">
                          <p className="font-semibold text-green-700 dark:text-green-400 text-sm sm:text-base">Sourate mémorisée — Mâ shâ' Allâh !</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">Lecture libre — {totalChunks > 1 ? `${totalChunks} pages` : '1 page'}</p>
                        </div>
                        <Sparkles className="w-5 sm:w-6 h-5 sm:h-6 text-green-500" />
                      </div>
                    )}

                    <div className="mushaf-frame islamic-pattern">
                      {/* Surah cartouche */}
                      {surah && (
                        <div className="mushaf-surah-header">
                          <span className="surah-name-ar">{surah.name}</span>
                          <span className="surah-name-latin">
                            {surah.transliteration} — {surah.translation}
                          </span>
                        </div>
                      )}

                      {/* Surah info */}
                      {surah && (
                        <p className="text-center text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                          {surah.type === 'meccan' ? 'Mecquoise' : 'Médinoise'} · {surah.total_verses} Versets
                        </p>
                      )}

                      {/* Ornamental Bismillah */}
                      {showBismillah && (
                        <div className="mushaf-bismillah">
                          <span className="mushaf-ornament">❁</span>
                          <span className="bismillah-text">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>
                          <span className="mushaf-ornament">❁</span>
                        </div>
                      )}

                      {/* Continuous Mushaf text */}
                      <div className="font-arabic-mushaf mushaf-font-md sm:mushaf-font-lg" dir="rtl">
                        {displayedVerses.map((verse: QuranVerse) => (
                          <span key={verse.id}>
                            <span className="mushaf-verse-text">{verse.text}</span>
                            <span className="verse-end-mark">
                              {' '}﴿{toArabicNumeral(verse.verse_number)}﴾{' '}
                            </span>
                          </span>
                        ))}
                      </div>

                      {/* Action button — only in learning mode */}
                      {!isSurahCompleted && (
                        <div className="flex justify-center mt-6 sm:mt-8">
                          {allChunkMemorized ? (
                            <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-green-500/10 text-green-700 dark:text-green-400 rounded-full border border-green-500/20">
                              <CheckCircle2 className="w-4 sm:w-5 h-4 sm:h-5" />
                              <span className="font-medium text-sm sm:text-base">{isLastChunk ? 'Sourate terminée !' : 'Versets mémorisés ✓'}</span>
                            </div>
                          ) : (
                            <Button
                              size="lg"
                              onClick={() => {
                                displayedVerses.forEach((v: QuranVerse) => {
                                  if (!isVerseMemorized(v.id)) handleMemorize(v.id);
                                });
                              }}
                              disabled={memorizeMutation.isPending}
                              className="gap-2 rounded-full px-5 sm:px-8 text-sm sm:text-base"
                            >
                              {memorizeMutation.isPending ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Enregistrement...</>
                              ) : (
                                <><CheckCircle2 className="w-4 sm:w-5 h-4 sm:h-5" /> {isLastChunk ? "J'ai terminé cette sourate" : "J'ai mémorisé ces versets"}</>
                              )}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Pagination */}
                    {totalChunks > 1 && (
                      <div className="flex items-center justify-center gap-4">
                        <Button variant="outline" size="sm" onClick={() => { setCurrentChunkIndex(i => Math.max(0, i - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }} disabled={currentChunkIndex === 0} className="gap-2">
                          <ChevronLeft className="w-4 h-4" /> Précédent
                        </Button>
                        <span className="text-sm text-muted-foreground">Page {currentChunkIndex + 1} / {totalChunks}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setCurrentChunkIndex(i => Math.min(totalChunks - 1, i + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          disabled={currentChunkIndex === totalChunks - 1 || isNextPageLocked}
                          className={`gap-2 ${isNextPageLocked ? 'opacity-50' : ''}`}
                          title={isNextPageLocked ? 'Mémorisez les versets de cette page pour débloquer la suivante' : ''}
                        >
                          {isNextPageLocked && <Lock className="w-3 h-3" />}
                          Suivant <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            // Regular Course Layout
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Video player */}
                <VideoPlayer thumbnail={course.thumbnail || undefined} title={currentLesson?.title || course.title} />

                {/* Current lesson info */}
                {currentLesson && (
                  <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-4">
                      <div>
                        <Badge variant="secondary" className="mb-2">
                          {course.category?.name || "Non catégorisé"}
                        </Badge>
                        <h1 className="text-xl sm:text-2xl font-serif font-bold text-foreground">
                          {currentLesson.title}
                        </h1>
                      </div>
                      <Button className="shrink-0 w-full sm:w-auto">
                        Marquer comme terminé
                      </Button>
                    </div>
                    <p className="text-muted-foreground">{currentLesson.description}</p>

                    {/* Instructor */}
                    {course.instructor && (
                      <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {course.instructor.first_name} {course.instructor.last_name}
                          </p>
                          <p className="text-sm text-muted-foreground">Instructeur</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Course overview */}
                <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                  <h2 className="text-xl font-serif font-bold mb-4">À propos de ce cours</h2>
                  <p className="text-muted-foreground mb-6">{course.description}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" />
                      <span className="text-sm text-foreground">{course.duration || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BarChart className="w-5 h-5 text-primary" />
                      <span className="text-sm text-foreground">{course.level}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-primary" fill="currentColor" />
                      <span className="text-sm text-foreground">
                        {course.rating ? `${course.rating} (avis)` : "Pas encore noté"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-primary" />
                      <span className="text-sm text-foreground">
                        {course.students_count || 0} étudiant{course.students_count !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Enroll Button or Progress */}
                {!isEnrolled ? (
                  <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <BookMarked className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-lg mb-2">Rejoindre ce cours</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Inscrivez-vous pour accéder à toutes les leçons et suivre votre progression.
                        </p>
                      </div>
                      <Button
                        onClick={handleEnroll}
                        disabled={enrollMutation.isPending}
                        className="w-full gap-2 neu-button"
                        size="lg"
                      >
                        {enrollMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Inscription...
                          </>
                        ) : (
                          <>
                            <BookMarked className="w-4 h-4" />
                            S'inscrire au cours
                          </>
                        )}
                      </Button>
                      {!authenticated && (
                        <p className="text-xs text-muted-foreground">
                          Vous devez être connecté pour vous inscrire
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Progress - Simplified */}
                    <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                      <h3 className="font-semibold mb-4">Votre progression</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Leçons complétées</span>
                          <span className="font-medium">{completedLessons} / {course.lessons_count || lessons.length}</span>
                        </div>
                        <Progress value={(completedLessons / (course.lessons_count || lessons.length)) * 100} className="h-2" />
                      </div>
                    </div>

                    {/* Lessons list */}
                    <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                      <h3 className="font-semibold mb-4">Contenu du cours</h3>
                      <LessonList
                        lessons={lessons.map((l) => ({
                          id: String(l.id),
                          title: l.title,
                          duration: l.duration || "N/A",
                          description: l.description,
                          isCompleted: false, // TODO: Get from lesson progress
                          isLocked: l.is_locked,
                        }))}
                        currentLessonId={currentLesson ? String(currentLesson.id) : ""}
                        onSelectLesson={(lesson) => {
                          const apiLesson = lessons.find((l) => String(l.id) === lesson.id);
                          if (apiLesson) setCurrentLesson(apiLesson);
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CourseDetail;
