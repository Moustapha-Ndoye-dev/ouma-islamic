/**
 * Quran Courses Page
 * Page pour afficher les cours Al Quran organisés par Juz (sans Hizb)
 */

import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Lock, Unlock, ChevronDown, ChevronUp, Search, Loader2, UserPlus, CheckCircle2, Play } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { quranService, QuranCourse } from "@/services/quran.service";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ROUTES } from "@/config/routes";
import { useToast } from "@/hooks/use-toast";
import { isAuthenticated, useCurrentUser } from "@/hooks/useCurrentUser";
import { courseService } from "@/services/api.course.service";
import { enrollmentService } from "@/services/api.enrollment.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";

const QuranCourses = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const authenticated = isAuthenticated();
  const currentUser = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJuz, setExpandedJuz] = useState<Set<number>>(new Set([30])); // Juz 30 (An-Nas) ouvert par défaut

  // Get last memorized surah from assessment
  const lastMemorizedSurah = quranService.getLastMemorizedSurah();

  // Enroll mutation
  const enrollMutation = useMutation({
    mutationFn: async ({ courseId, surahId }: { courseId?: number; surahId?: number }) => {
      return enrollmentService.enrollInCourse(courseId, surahId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast({
        title: "Succès",
        description: "Vous êtes maintenant inscrit à ce cours. Vous pouvez le commencer depuis votre tableau de bord.",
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

  const handleEnroll = (courseId?: number, surahId?: number) => {
    if (!authenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    enrollMutation.mutate({ courseId, surahId });
  };

  // Fetch surahs from API - organized by Juz only
  const { data: coursesByJuz, isLoading, error } = useQuery({
    queryKey: ["quran-courses", lastMemorizedSurah],
    queryFn: async () => {
      console.log("[QuranCourses] useQuery - Début du chargement");
      const result = await quranService.getCoursesByJuz(lastMemorizedSurah);
      console.log("[QuranCourses] useQuery - Données chargées", {
        juzCount: result.size,
        totalCourses: Array.from(result.values()).reduce((sum, list) => sum + list.length, 0),
      });
      return result;
    },
  });

  // Log errors
  useEffect(() => {
    if (error) {
      console.error("[QuranCourses] Erreur lors du chargement", error);
    }
  }, [error]);


  // Load courses from database to get real course IDs by surah_id
  const { data: dbCoursesResponse } = useQuery({
    queryKey: ["courses", "quran"],
    queryFn: () => courseService.getCourses(),
  });

  // Load enrollments to check if user is already enrolled
  const { data: enrollmentsResponse } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
    enabled: authenticated,
  });

  const enrollments = enrollmentsResponse?.data || [];

  // Create a map of surah_id -> course_id
  const surahToCourseMap = useMemo(() => {
    const dbCourses = dbCoursesResponse?.data || [];
    const map = new Map<number, number>();
    dbCourses.forEach((course) => {
      if (course.surah_id) {
        map.set(course.surah_id, course.id);
      }
    });
    return map;
  }, [dbCoursesResponse?.data]);

  // Check if user is enrolled in a course (by course_id or surah_id)
  const isEnrolledInCourse = (courseId?: number, surahId?: number): boolean => {
    if (!authenticated) return false;
    if (courseId && enrollments.some(e => e.course_id === courseId && (e.status === "active" || e.status === "completed"))) {
      return true;
    }
    if (surahId) {
      return enrollments.some(e =>
        e.course?.surah_id === surahId && (e.status === "active" || e.status === "completed")
      );
    }
    return false;
  };

  // Load Quran stats for enrolled courses to check completion
  const enrolledCourseIds = useMemo(() => {
    const dbCourses = dbCoursesResponse?.data || [];
    return enrollments
      .filter(e => e.status === "active" || e.status === "completed")
      .map(e => e.course_id)
      .filter(id => dbCourses.some(c => c.id === id && c.surah_id));
  }, [enrollments, dbCoursesResponse?.data]);

  const { data: quranStatsResponses } = useQuery({
    queryKey: ["quran-stats-qcourses", enrolledCourseIds],
    queryFn: async () => {
      const statsPromises = enrolledCourseIds.map(async (id) => {
        try {
          const response = await quranVerseProgressService.getStats(id);
          return { courseId: id, stats: response.data };
        } catch {
          return { courseId: id, stats: null };
        }
      });
      return Promise.all(statsPromises);
    },
    enabled: enrolledCourseIds.length > 0 && authenticated,
  });

  // Helper: is a surah course completed?
  const isSurahCompleted = (surahId: number): boolean => {
    const courseId = surahToCourseMap.get(surahId);
    if (!courseId) return false;
    const stats = quranStatsResponses?.find((s) => s.courseId === courseId)?.stats;
    return !!stats && stats.progress_percentage >= 100;
  };

  // Helper: is a surah unlocked based on real progress (previous surah completed)
  const isSurahUnlockedByProgress = (surahNumber: number): boolean => {
    // Surah 114 (An-Nas) & first surah are always unlocked
    if (surahNumber === 114 || surahNumber === 1) return true;
    // Check if user is already enrolled in this surah
    const courseId = surahToCourseMap.get(surahNumber);
    if (courseId && isEnrolledInCourse(courseId, surahNumber)) return true;
    // Check if the previous surah (number + 1 in reverse order for Quran) is completed
    // In Quran, surah 114 is first to learn, then 113, etc.
    const prevSurahNumber = surahNumber + 1;
    return isSurahCompleted(prevSurahNumber);
  };

  // Organize by Juz (30 to 1) - direct surahs, no Hizb grouping
  // Remove duplicates by ensuring each surah appears only once
  const juzGroups = useMemo(() => {
    if (!coursesByJuz) return {};

    const groups: Record<number, QuranCourse[]> = {};
    const seenSurahs = new Set<number>();

    for (const [juz, courses] of coursesByJuz.entries()) {
      // Filter out duplicates
      const uniqueCourses = courses.filter((course) => {
        if (seenSurahs.has(course.surah.id)) {
          return false;
        }
        seenSurahs.add(course.surah.id);
        return true;
      });

      if (uniqueCourses.length > 0) {
        groups[juz] = uniqueCourses;
      }
    }

    return groups;
  }, [coursesByJuz]);

  // Filter courses by search
  const filteredJuzGroups = useMemo(() => {
    if (!searchQuery) return juzGroups;

    const filtered: Record<number, QuranCourse[]> = {};
    const lowerQuery = searchQuery.toLowerCase();

    for (const [juz, courses] of Object.entries(juzGroups)) {
      const matching = courses.filter(
        (c) =>
          c.surah.transliteration.toLowerCase().includes(lowerQuery) ||
          c.surah.translation.toLowerCase().includes(lowerQuery) ||
          c.surah.name.includes(lowerQuery) ||
          c.surah.number.toString().includes(lowerQuery)
      );
      if (matching.length > 0) {
        filtered[Number(juz)] = matching;
      }
    }

    return filtered;
  }, [juzGroups, searchQuery]);

  const toggleJuz = (juz: number) => {
    const newExpanded = new Set(expandedJuz);
    if (newExpanded.has(juz)) {
      newExpanded.delete(juz);
    } else {
      newExpanded.add(juz);
    }
    setExpandedJuz(newExpanded);
  };

  const getJuzTitle = (juz: number): string => {
    if (juz === 1) return "Juz 1 - Al-Fatihah";
    if (juz === 30) return "Juz 30 - Amma (An-Nas)";
    return `Juz ${juz}`;
  };

  // Sort Juzs from 30 to 1 (An-Nas to Al-Baqarah)
  const sortedJuzs = [...Object.keys(filteredJuzGroups).map(Number)].sort((a, b) => b - a);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary/5 to-background py-12 mb-8">
          <div className="container mx-auto px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                Al Quran - Mémorisation
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Apprenez et mémorisez le Coran sourate par sourate, organisé par Juz (de An-Nas à Al-Baqarah)
              </p>

              {/* Search Bar */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher une sourate..."
                  className="pl-12 h-14 text-base rounded-xl shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {!authenticated && (
                <div className="mt-6">
                  <Button
                    onClick={() => navigate(ROUTES.LOGIN)}
                    variant="outline"
                    className="gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    Connectez-vous pour commencer
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 lg:px-8 max-w-6xl">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Chargement des sourates...</p>
            </div>
          ) : error ? (
            <Card className="py-12 text-center">
              <CardContent>
                <BookOpen className="w-12 h-12 text-destructive mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-destructive">Erreur de chargement</h3>
                <p className="text-muted-foreground mb-4">
                  {error instanceof Error ? error.message : "Une erreur est survenue lors du chargement des sourates."}
                </p>
                <Button
                  onClick={() => globalThis.location.reload()}
                  variant="outline"
                >
                  Réessayer
                </Button>
              </CardContent>
            </Card>
          ) : sortedJuzs.length === 0 ? (
            <Card className="py-12 text-center">
              <CardContent>
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune sourate trouvée</h3>
                <p className="text-muted-foreground mb-2">
                  {searchQuery
                    ? "Aucune sourate ne correspond à votre recherche."
                    : "Aucune sourate disponible. Vérifiez la console pour plus de détails."
                  }
                </p>
                {!searchQuery && (
                  <p className="text-xs text-muted-foreground">
                    Ouvrez la console du navigateur (F12) pour voir les logs de débogage.
                  </p>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {sortedJuzs.map((juz) => {
                const courses = filteredJuzGroups[juz] || [];
                const isJuzExpanded = expandedJuz.has(juz);

                return (
                  <Card key={juz} className="overflow-hidden">
                    <Collapsible open={isJuzExpanded} onOpenChange={() => toggleJuz(juz)}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <BookOpen className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <CardTitle className="text-xl">{getJuzTitle(juz)}</CardTitle>
                                <CardDescription>
                                  {courses.length} sourate{courses.length > 1 ? "s" : ""}
                                </CardDescription>
                              </div>
                            </div>
                            {isJuzExpanded ? (
                              <ChevronUp className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {courses.map((course) => {
                              // Find course in database by surah_id
                              const courseId = surahToCourseMap.get(course.surah.id);
                              const hasCourseInDb = !!courseId;
                              const isEnrolled = isEnrolledInCourse(courseId, course.surah.id);
                              const completed = isSurahCompleted(course.surah.id);
                              // Use real progress to determine lock state
                              const isReallyLocked = course.isLocked && !isSurahUnlockedByProgress(course.surah.id);

                              return (
                                <Card
                                  key={course.surah.id}
                                  className={`h-full transition-all ${isReallyLocked
                                    ? "opacity-60"
                                    : "hover:shadow-md"
                                    }`}
                                >
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          {completed ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                                          ) : isReallyLocked ? (
                                            <Lock className="w-4 h-4 text-muted-foreground" />
                                          ) : (
                                            <Unlock className="w-4 h-4 text-green-500" />
                                          )}
                                          <Badge
                                            variant={
                                              completed
                                                ? "default"
                                                : isReallyLocked
                                                  ? "secondary"
                                                  : "default"
                                            }
                                            className={completed ? "bg-green-500 text-xs" : "text-xs"}
                                          >
                                            {completed ? "Terminé" : `Sourate ${course.surah.number}`}
                                          </Badge>
                                        </div>
                                        <h3 className="font-semibold text-sm line-clamp-1">
                                          {course.surah.transliteration}
                                        </h3>
                                        <p className="text-xs text-muted-foreground line-clamp-1">
                                          {course.surah.translation}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex items-center justify-between mt-3">
                                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span>
                                          {course.surah.total_verses} verset
                                          {course.surah.total_verses > 1 ? "s" : ""}
                                        </span>
                                      </div>
                                      {!isReallyLocked && (
                                        completed ? (
                                          // Completed → Terminé button
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="gap-2"
                                            onClick={() => {
                                              if (courseId) {
                                                navigate(`/course/${courseId}`);
                                              } else {
                                                navigate(`/course/quran/${course.surah.id}`);
                                              }
                                            }}
                                          >
                                            <CheckCircle2 className="w-3 h-3" />
                                            Terminé
                                          </Button>
                                        ) : isEnrolled ? (
                                          // Enrolled → Continuer button
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="gap-2"
                                            onClick={() => {
                                              if (courseId) {
                                                navigate(`/course/${courseId}`);
                                              } else {
                                                navigate(`/course/quran/${course.surah.id}`);
                                              }
                                            }}
                                          >
                                            <Play className="w-3 h-3" />
                                            Continuer
                                          </Button>
                                        ) : (
                                          // Not enrolled → S'inscrire
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              const courseIdToUse = hasCourseInDb && courseId ? courseId : undefined;
                                              const surahIdToUse = !hasCourseInDb ? course.surah.id : undefined;
                                              handleEnroll(courseIdToUse, surahIdToUse);
                                            }}
                                            className="gap-2"
                                            disabled={enrollMutation.isPending}
                                          >
                                            {enrollMutation.isPending ? (
                                              <Loader2 className="w-3 h-3 animate-spin" />
                                            ) : (
                                              <UserPlus className="w-3 h-3" />
                                            )}
                                            S'inscrire
                                          </Button>
                                        )
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default QuranCourses;
