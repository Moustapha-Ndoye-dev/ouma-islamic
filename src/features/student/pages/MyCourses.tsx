import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Play, CheckCircle2, Search, Loader2, BookOpenCheck } from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { enrollmentService } from "@/services/api.enrollment.service";
import { courseService } from "@/services/api.course.service";
import { lessonProgressService } from "@/services/api.lesson-progress.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { lessonService } from "@/services/api.lesson.service";
import { ROUTES } from "@/config/routes";

interface LessonProgress {
  id: number;
  course_id: number;
  lesson_id: number;
  progress_percentage: number;
  is_completed: boolean;
}

const MyCourses = () => {
  const currentUser = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"in_progress" | "completed">("in_progress");

  // Load ALL available courses
  const { data: allCoursesResponse, isLoading: isLoadingAllCourses } = useQuery({
    queryKey: ["courses", "all"],
    queryFn: () => courseService.getCourses(),
    staleTime: 60_000,
  });

  const allCourses = allCoursesResponse?.data || [];

  // Load enrollments
  const { data: enrollmentsResponse, isLoading: isLoadingEnrollments } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
    staleTime: 30_000,
  });

  const enrollments = enrollmentsResponse?.data || [];
  const quranCourseIds = allCourses.filter((c) => c.surah_id).map((c) => c.id);

  // Load lessons for all courses
  const allCourseIds = allCourses.map((c) => c.id);
  const { data: lessonsData } = useQuery({
    queryKey: ["lessons", "all-courses", allCourseIds],
    queryFn: async () => {
      const lessons = await Promise.all(
        allCourseIds.map((id) => lessonService.getLessons(id))
      );
      return lessons.flatMap((l) => l.data || []);
    },
    enabled: allCourseIds.length > 0,
    staleTime: 60_000,
  });

  // Load progress
  const { data: progressResponse, isLoading: isLoadingProgress } = useQuery({
    queryKey: ["lesson-progress", "student"],
    queryFn: () => lessonProgressService.getProgress(),
    staleTime: 30_000,
  });

  const progress: LessonProgress[] = progressResponse?.data || [];

  // Load Quran stats
  const { data: quranStatsResponses, isLoading: isLoadingQuranStats } = useQuery({
    queryKey: ["quran-stats", quranCourseIds],
    queryFn: async () => {
      const statsPromises = quranCourseIds.map(async (id) => {
        try {
          const response = await quranVerseProgressService.getStats(id);
          return { courseId: id, stats: response.data };
        } catch {
          return { courseId: id, stats: null };
        }
      });
      return Promise.all(statsPromises);
    },
    enabled: quranCourseIds.length > 0,
    staleTime: 30_000,
  });

  const isAllDataLoading = isLoadingAllCourses || isLoadingEnrollments || isLoadingProgress
    || (quranCourseIds.length > 0 && isLoadingQuranStats);

  // Get progress for a course
  const getCourseProgress = (courseId: number) => {
    const isQuranCourse = quranCourseIds.includes(courseId);
    if (isQuranCourse) {
      const stats = quranStatsResponses?.find((s) => s.courseId === courseId)?.stats;
      if (stats && stats.total_verses > 0) {
        return { value: stats.progress_percentage, label: `${stats.memorized_verses}/${stats.total_verses} versets`, isCompleted: stats.progress_percentage >= 100 };
      }
      return { value: 0, label: "", isCompleted: false };
    } else {
      const courseProgress = progress.filter((p) => p.course_id === courseId);
      if (courseProgress.length > 0) {
        const completed = courseProgress.filter((p) => p.is_completed).length;
        const courseLessons = lessonsData?.filter((l: any) => l.course_id === courseId) || [];
        const total = courseLessons.length || courseProgress.length;
        const pct = Math.round((completed / total) * 100);
        return { value: pct, label: `${completed}/${total} leçons`, isCompleted: pct >= 100 };
      }
      return { value: 0, label: "", isCompleted: false };
    }
  };

  // Only show enrolled courses (in progress or completed)
  const enrolledCourses = allCourses
    .filter((course) => {
      const enrollment = enrollments.find((e) => e.course_id === course.id);
      return enrollment && (enrollment.status === "active" || enrollment.status === "completed");
    })
    .filter((course) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        course.title.toLowerCase().includes(q) ||
        course.category?.name?.toLowerCase().includes(q) ||
        course.description?.toLowerCase().includes(q)
      );
    })
    .map((course) => {
      const prog = getCourseProgress(course.id);
      return { ...course, progress: prog };
    });

  // Separate into in-progress and completed
  const inProgressCourses = enrolledCourses.filter((c) => !c.progress.isCompleted);
  const completedCourses = enrolledCourses.filter((c) => c.progress.isCompleted);

  const displayedCourses = activeTab === "in_progress" ? inProgressCourses : completedCourses;

  if (isAllDataLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar
          role={currentUser?.role || "student"}
          userName={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Étudiant"}
          userEmail={currentUser?.email || ""}
        />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Chargement des cours...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role={currentUser?.role || "student"}
        userName={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Étudiant"}
        userEmail={currentUser?.email || ""}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Explorer</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  className="pl-9 w-48 md:w-64 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-4">
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-border">
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "in_progress"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              onClick={() => setActiveTab("in_progress")}
            >
              En cours ({inProgressCourses.length})
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "completed"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              onClick={() => setActiveTab("completed")}
            >
              Terminés ({completedCourses.length})
            </button>
          </div>

          {enrolledCourses.length === 0 && !searchQuery ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-serif font-bold text-lg mb-2">Aucun cours</h3>
                <p className="text-muted-foreground mb-4">
                  Inscrivez-vous à un cours depuis vos inscriptions.
                </p>
                <Link to={ROUTES.STUDENT_ENROLLMENTS}>
                  <Button>Mes inscriptions</Button>
                </Link>
              </CardContent>
            </Card>
          ) : displayedCourses.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                {activeTab === "in_progress" ? (
                  <>
                    <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="font-serif font-bold text-lg mb-2">
                      {searchQuery ? "Aucun résultat" : "Aucun cours en cours"}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery ? "Essayez avec d'autres mots-clés." : "Tous vos cours sont terminés !"}
                    </p>
                    {!searchQuery && (
                      <Link to={ROUTES.COURSES}>
                        <Button className="gap-2">
                          <BookOpen className="w-4 h-4" />
                          S'inscrire à un cours
                        </Button>
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="font-serif font-bold text-lg mb-2">
                      {searchQuery ? "Aucun résultat" : "Aucun cours terminé"}
                    </h3>
                    <p className="text-muted-foreground">
                      {searchQuery ? "Essayez avec d'autres mots-clés." : "Vos cours terminés apparaîtront ici."}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {displayedCourses.map((course) => (
                <Card key={course.id} className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Thumbnail */}
                    <div className="w-full md:w-48 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0 relative">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/5">
                          <BookOpen className="w-12 h-12 text-primary/20" />
                        </div>
                      )}
                      {course.progress.isCompleted && (
                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 className="w-10 h-10 text-green-500" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          {course.category && (
                            <Badge variant="outline" className="mb-2">
                              {course.category.name}
                            </Badge>
                          )}
                          <h3 className="font-serif font-bold text-lg mb-1">{course.title}</h3>
                          {course.instructor && (
                            <p className="text-sm text-muted-foreground">
                              Par {course.instructor.first_name} {course.instructor.last_name}
                            </p>
                          )}
                        </div>
                        <Badge className={course.progress.isCompleted ? "bg-green-500" : "bg-blue-500"}>
                          {course.progress.isCompleted ? "Terminé" : "En cours"}
                        </Badge>
                      </div>

                      {course.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                      )}

                      {/* Progress for in-progress courses only */}
                      {!course.progress.isCompleted && course.progress.value > 0 && (
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{course.progress.label}</span>
                            <span className="font-medium text-primary">{course.progress.value}%</span>
                          </div>
                          <Progress value={course.progress.value} className="h-2" />
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 mt-2">
                        <Link to={`/course/${course.id}`}>
                          {course.progress.isCompleted ? (
                            <Button size="sm" variant="outline" className="gap-2">
                              <BookOpenCheck className="w-4 h-4" />
                              Lire
                            </Button>
                          ) : (
                            <Button size="sm" className="gap-2">
                              <Play className="w-4 h-4" />
                              Continuer
                            </Button>
                          )}
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default MyCourses;
