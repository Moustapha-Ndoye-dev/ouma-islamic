/**
 * Course Details Inline Component
 * Affiche les détails d'un cours directement dans "Mes cours" avec le tuteur virtuel
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, CheckCircle2, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { courseService } from "@/services/api.course.service";
import { quranApiService, QuranVerse } from "@/services/api.quran.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { quranStructureService } from "@/services/quran-structure.service";
import { VirtualTutor } from "@/features/quran/components/VirtualTutor";
import { TutorAvatar } from "@/features/quran/components/TutorAvatar";
import { elevenLabsService } from "@/services/elevenlabs.service";
import { useToast } from "@/hooks/use-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface CourseDetailsInlineProps {
  courseId: number;
}

export const CourseDetailsInline = ({ courseId }: CourseDetailsInlineProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentUser = useCurrentUser();

  // Load course details
  const { data: courseResponse, isLoading: isLoadingCourse } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => courseService.getCourse(courseId),
  });

  const course = courseResponse?.data;
  const isQuranCourse = !!course?.surah_id;
  const surahId = course?.surah_id;

  // Load surah and verses for Quran courses
  const { data: surahResponse } = useQuery({
    queryKey: ["surah", surahId],
    queryFn: () => quranApiService.getSurahById(surahId!),
    enabled: isQuranCourse && !!surahId,
  });

  const { data: versesResponse } = useQuery({
    queryKey: ["quran-verses", surahId],
    queryFn: () => quranApiService.getVerses(surahId!),
    enabled: isQuranCourse && !!surahId,
  });

  // Load verse progress
  const { data: quranVerseProgressResponse } = useQuery({
    queryKey: ["quran-verse-progress", surahId],
    queryFn: () => quranVerseProgressService.getProgressBySurah(surahId!),
    enabled: isQuranCourse && !!surahId,
  });

  const surah = surahResponse?.data;
  const verses = versesResponse?.data || [];
  const quranVerseProgress = quranVerseProgressResponse?.data || [];

  const lastMemorizedVerseNumber = quranVerseProgress
    .filter(p => p.is_memorized)
    .sort((a, b) => (b.verse?.verse_number || 0) - (a.verse?.verse_number || 0))
    .at(0)?.verse?.verse_number || 0;

  // Mark verse as memorized mutation
  const memorizeMutation = useMutation({
    mutationFn: (verseId: number) => quranVerseProgressService.markAsMemorized(verseId),
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["quran-verse-progress"] });
      queryClient.invalidateQueries({ queryKey: ["quran-stats"] });
      
      // Faire parler le tuteur avec un message d'encouragement
      if (surah && elevenLabsService.isConfigured() && response.data) {
        const verseId = response.data.verse_id;
        const verseNumber = verses.find(v => v.id === verseId)?.verse_number || 0;
        const memorizedCount = quranVerseProgress.filter(p => p.is_memorized).length + 1;
        const totalVerses = surah.total_verses;
        
        let encouragementMessage = "";
        if (memorizedCount === totalVerses) {
          encouragementMessage = `Félicitations ! Vous avez mémorisé toute la sourate ${surah.transliteration} ! Masha'Allah ! C'est un accomplissement remarquable.`;
        } else if (memorizedCount % 5 === 0) {
          encouragementMessage = `Excellent travail ! Vous avez mémorisé ${memorizedCount} versets de la sourate ${surah.transliteration}. Continuez ainsi !`;
        } else {
          encouragementMessage = `Très bien ! Vous avez mémorisé le verset ${verseNumber} de la sourate ${surah.transliteration}. Continuez votre apprentissage !`;
        }
        
        try {
          await elevenLabsService.speak(encouragementMessage);
        } catch (error) {
          console.error("Erreur lors de la synthèse vocale:", error);
        }
      }
      
      toast({
        title: "Excellent !",
        description: response.message || "Verset marqué comme mémorisé.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la mémorisation.",
        variant: "destructive",
      });
    },
  });

  if (isLoadingCourse) {
    return (
      <div className="mt-4 p-4 border-t">
        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
      </div>
    );
  }

  if (!course) {
    return null;
  }

  if (isQuranCourse && surah) {
    const surahJuz = quranStructureService.getJuzForSurah(surah.number);
    const surahHizb = quranStructureService.getHizbForSurah(surah.number);
    const memorizedCount = quranVerseProgress.filter(p => p.is_memorized).length;

    return (
      <div className="mt-6 pt-6 border-t space-y-6">
        {/* Virtual Tutor */}
        <VirtualTutor
          currentVerse={lastMemorizedVerseNumber + 1}
          totalVerses={surah.total_verses}
          memorizedCount={memorizedCount}
          isFirstTime={lastMemorizedVerseNumber === 0}
          isContinuing={lastMemorizedVerseNumber > 0 && lastMemorizedVerseNumber < surah.total_verses}
          message={
            lastMemorizedVerseNumber === 0
              ? `Bienvenue ! Vous êtes sur la sourate ${surah.number} : ${surah.transliteration} (${surah.translation}). Cette sourate contient ${surah.total_verses} versets. Commencez par mémoriser le premier verset. Je serai là pour vous guider à chaque étape.`
              : lastMemorizedVerseNumber === surah.total_verses
              ? `Félicitations ! Vous avez mémorisé toute la sourate ${surah.transliteration} ! Masha'Allah ! C'est un accomplissement remarquable.`
              : undefined
          }
        />
        
        {/* Floating Avatar - Always visible with AI */}
        <TutorAvatar
          message={
            lastMemorizedVerseNumber === 0
              ? currentUser
                ? `Bonjour ${currentUser.firstName} ! Commencez par mémoriser le premier verset de ${surah.transliteration}.`
                : `Commencez par mémoriser le premier verset de ${surah.transliteration}.`
              : currentUser
              ? `Bonjour ${currentUser.firstName} ! Vous avez mémorisé ${memorizedCount} versets sur ${surah.total_verses}. Continuez !`
              : `Vous avez mémorisé ${memorizedCount} versets sur ${surah.total_verses}. Continuez !`
          }
          position="bottom-right"
          autoShow={true}
          autoHideDelay={15000}
          enableVoice={true}
          useAI={true}
          context={{
            userName: currentUser?.firstName,
            surahName: surah.transliteration,
            surahNumber: surah.number,
            currentVerse: lastMemorizedVerseNumber + 1,
            totalVerses: surah.total_verses,
            memorizedCount,
            isEnrolled: true,
            isFirstTime: lastMemorizedVerseNumber === 0,
            userProgress: surah.total_verses > 0 ? (memorizedCount / surah.total_verses) * 100 : 0,
            lastAction: lastMemorizedVerseNumber === 0 ? "started" : undefined,
          }}
        />

        {/* Surah Header */}
        <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge variant="outline" className="font-mono text-base px-3 py-1">Sourate {surah.number}</Badge>
              {surahJuz && surahHizb && (
                <Badge variant="secondary" className="text-base px-3 py-1">Juz {surahJuz} • Hizb {surahHizb}</Badge>
              )}
              <Badge variant={surah.type === "meccan" ? "default" : "outline"} className="text-base px-3 py-1">
                {surah.type === "meccan" ? "Mecquoise" : "Médinoise"}
              </Badge>
            </div>
            <CardTitle className="text-3xl md:text-4xl font-serif font-bold mb-3 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {surah.transliteration}
            </CardTitle>
            <CardDescription className="text-xl font-semibold mb-2">
              {surah.translation}
            </CardDescription>
            <p className="text-lg text-muted-foreground font-medium mb-4">
              {surah.name}
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="font-medium">
                {surah.total_verses} verset{surah.total_verses > 1 ? "s" : ""}
              </span>
              <span className="text-primary font-semibold">
                {memorizedCount} / {surah.total_verses} mémorisés
              </span>
            </div>
          </CardHeader>
        </Card>

        {/* Verses */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {verses.slice(0, 10).map((verse: QuranVerse) => {
            const isLocked = verse.verse_number > lastMemorizedVerseNumber + 1;
            const isMemorized = quranVerseProgress.some(p => p.verse_id === verse.id && p.is_memorized);
            const isCurrent = !isLocked && !isMemorized && verse.verse_number === lastMemorizedVerseNumber + 1;

            return (
              <Card key={verse.id} className={isLocked ? "opacity-50" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="font-mono text-sm">
                      Verset {verse.verse_number}
                    </Badge>
                    {isMemorized && (
                      <Badge variant="default" className="bg-green-500 gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Mémorisé
                      </Badge>
                    )}
                    {isLocked && (
                      <Badge variant="secondary" className="gap-1">
                        <Lock className="w-3 h-3" />
                        Verrouillé
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-right" dir="rtl">
                    <p className="text-xl md:text-2xl font-arabic leading-relaxed">
                      {verse.text}
                    </p>
                  </div>
                  <div className="pt-4 border-t">
                    <p className="text-base text-muted-foreground leading-relaxed">
                      {verse.translation}
                    </p>
                  </div>
                  {!isLocked && isCurrent && (
                    <div className="pt-4 border-t flex justify-end">
                      <Button
                        onClick={() => memorizeMutation.mutate(verse.id)}
                        disabled={memorizeMutation.isPending}
                        className="gap-2"
                        size="sm"
                      >
                        {memorizeMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            J'ai mémorisé
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {verses.length > 10 && (
            <div className="text-center pt-4">
              <Button variant="outline" asChild>
                <Link to={`/course/${courseId}`}>
                  Voir tous les versets ({verses.length})
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Regular course details
  return (
    <div className="mt-6 pt-6 border-t">
      <Card>
        <CardHeader>
          <CardTitle>Détails du cours</CardTitle>
          <CardDescription>{course.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>Niveau:</strong> {course.level}</p>
            {course.duration && <p><strong>Durée:</strong> {course.duration}</p>}
            {course.rating && <p><strong>Note:</strong> {course.rating}/5</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

