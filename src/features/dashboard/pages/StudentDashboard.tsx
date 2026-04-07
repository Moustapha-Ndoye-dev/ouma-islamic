import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, TrendingUp, Loader2, CheckCircle2, Play, Search, ArrowRight, BookOpenCheck } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { enrollmentService } from "@/services/api.enrollment.service";
import { lessonProgressService } from "@/services/api.lesson-progress.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { courseService } from "@/services/api.course.service";
import { ROUTES } from "@/config/routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface LessonProgress {
  id: number;
  course_id: number;
  lesson_id: number;
  progress_percentage: number;
  is_completed: boolean;
}

const StudentDashboard = () => {
  const currentUser = useCurrentUser();
  const [activeTab, setActiveTab] = useState<"in_progress" | "completed">("in_progress");

  // Load enrollments
  const { data: enrollmentsResponse, isFetching: isFetchingEnrollments } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
  });

  // Load courses in progress (enrollments with active status)
  const allEnrollments = enrollmentsResponse?.data || [];
  const activeEnrollments = allEnrollments.filter((e) => e.status === "active");

  // Load all courses to check which are Quran courses
  const { data: allCoursesResponse } = useQuery({
    queryKey: ["courses", "all"],
    queryFn: () => courseService.getCourses(),
  });

  const allCourses = allCoursesResponse?.data || [];
  const quranCourseIds = allCourses.filter((c) => c.surah_id).map((c) => c.id);

  // Load lesson progress for regular courses
  const { data: progressResponse, isFetching: isFetchingProgress } = useQuery({
    queryKey: ["lesson-progress", "student"],
    queryFn: () => lessonProgressService.getProgress(),
    enabled: allEnrollments.length > 0,
  });

  // Load Quran verse progress for Quran courses
  const { data: quranProgressResponse, isFetching: isFetchingQuranProgress } = useQuery({
    queryKey: ["quran-verse-progress", "student"],
    queryFn: () => quranVerseProgressService.getProgress(),
    enabled: allEnrollments.length > 0 && quranCourseIds.length > 0,
  });

  // Load Quran stats for each Quran course
  const { data: quranStatsResponses } = useQuery({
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
    enabled: quranCourseIds.length > 0 && allEnrollments.length > 0,
  });

  // Wait for ALL data before rendering to prevent flicker
  const isDataReady = !isFetchingEnrollments
    && (allEnrollments.length === 0 || !isFetchingProgress)
    && (quranCourseIds.length === 0 || allEnrollments.length === 0 || !isFetchingQuranProgress);

  // Calculate stats from real backend data
  const progress = progressResponse?.data || [];
  const quranProgress = quranProgressResponse?.data || [];

  // Calculate number of courses started (has any progress)
  const coursesStarted = activeEnrollments.filter((e) => {
    const isQuranCourse = quranCourseIds.includes(e.course_id);
    if (isQuranCourse) {
      return quranProgress.some((p) => p.course_id === e.course_id);
    } else {
      return progress.some((p: LessonProgress) => p.course_id === e.course_id);
    }
  }).length;

  // Calculate number of lessons completed
  const lessonsCompleted = progress.filter((p: LessonProgress) => p.is_completed).length;

  // Calculate verses memorized
  const versesMemorized = quranProgress.filter((p) => p.is_memorized).length;

  // Calculate average progress across all courses (regular + Quran)
  const totalProgress = (() => {
    const courseProgresses: number[] = [];
    const progressByCourse = new Map<number, number[]>();
    progress.forEach((p: LessonProgress) => {
      if (!progressByCourse.has(p.course_id)) {
        progressByCourse.set(p.course_id, []);
      }
      progressByCourse.get(p.course_id)!.push(p.progress_percentage || 0);
    });
    progressByCourse.forEach((percentages) => {
      const courseAvg = percentages.length > 0
        ? Math.round(percentages.reduce((acc, val) => acc + val, 0) / percentages.length)
        : 0;
      courseProgresses.push(courseAvg);
    });
    quranStatsResponses?.forEach(({ stats }) => {
      if (stats && stats.total_verses > 0) {
        courseProgresses.push(stats.progress_percentage);
      }
    });
    return courseProgresses.length > 0
      ? Math.round(courseProgresses.reduce((acc, val) => acc + val, 0) / courseProgresses.length)
      : 0;
  })();

  // Helper: get progress for a course
  const getCourseProgress = (courseId: number) => {
    const isQuranCourse = quranCourseIds.includes(courseId);
    if (isQuranCourse) {
      const quranStats = quranStatsResponses?.find((s) => s.courseId === courseId)?.stats;
      if (quranStats) {
        return {
          value: quranStats.progress_percentage,
          description: `${quranStats.memorized_verses} / ${quranStats.total_verses} versets mémorisés`,
          isCompleted: quranStats.progress_percentage >= 100,
        };
      }
      return { value: 0, description: "", isCompleted: false };
    } else {
      const courseProgresses = progress.filter(
        (p: LessonProgress) => p.course_id === courseId
      );
      const completed = courseProgresses.filter((p: LessonProgress) => p.is_completed).length;
      const value = courseProgresses.length > 0
        ? Math.round(
          courseProgresses.reduce((acc: number, p: LessonProgress) => acc + (p.progress_percentage || 0), 0) /
          courseProgresses.length
        )
        : 0;
      return {
        value,
        description: `${completed} leçons complétées`,
        isCompleted: value >= 100,
      };
    }
  };

  // Build courses list with progress
  const allCoursesWithProgress = allEnrollments
    .filter((e) => e.status === "active" || e.status === "completed")
    .map((enrollment) => {
      const course = allCourses.find((c) => c.id === enrollment.course_id);
      const prog = getCourseProgress(enrollment.course_id);
      return {
        courseId: enrollment.course_id,
        title: course?.title || enrollment.course?.title || "Cours",
        category: course?.category?.name,
        ...prog,
      };
    });

  // Separate in-progress and completed courses
  const inProgressCourses = allCoursesWithProgress.filter((c) => !c.isCompleted && c.value > 0);
  const completedCourses = allCoursesWithProgress.filter((c) => c.isCompleted);

  if (!isDataReady) {
    return (
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar
          role="student"
          userName={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Étudiant"}
          userEmail={currentUser?.email || ""}
        />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!isDataReady) {
    return (
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar
          role="student"
          userName={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Étudiant"}
          userEmail={currentUser?.email || ""}
        />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="student"
        userName={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Étudiant"}
        userEmail={currentUser?.email || ""}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Tableau de bord</h1>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Stats */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-border pb-4">
            <StatCard title="Inscriptions" value={activeEnrollments.length} icon={BookOpen} iconColor="primary" />
            <div className="w-px h-8 bg-border hidden sm:block" />
            <StatCard title="Cours commencés" value={coursesStarted} icon={Play} iconColor="primary" />
            <div className="w-px h-8 bg-border hidden sm:block" />
            <StatCard title="Progression moyenne" value={`${totalProgress}%`} icon={TrendingUp} iconColor="primary" />
            {lessonsCompleted > 0 && (
              <>
                <div className="w-px h-8 bg-border hidden sm:block" />
                <StatCard title="Leçons complétées" value={lessonsCompleted} icon={CheckCircle2} iconColor="primary" />
              </>
            )}
            {versesMemorized > 0 && (
              <>
                <div className="w-px h-8 bg-border hidden sm:block" />
                <StatCard title="Versets mémorisés" value={versesMemorized} icon={CheckCircle2} iconColor="primary" />
              </>
            )}
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link to={ROUTES.STUDENT_ENROLLMENTS}>
              <Card className="hover:border-primary/40 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Mes inscriptions</p>
                    <p className="text-xs text-muted-foreground">{activeEnrollments.length} cours</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>


            <Link to="/dashboard/progress">
              <Card className="hover:border-primary/40 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Ma progression</p>
                    <p className="text-xs text-muted-foreground">{totalProgress}% global</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Tabs: En cours / Terminés */}
          <section>
            <div className="flex items-center gap-1 mb-4 border-b border-border">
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

            {activeTab === "in_progress" && (
              <>
                {inProgressCourses.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <CardTitle className="mb-2">Aucun cours en cours</CardTitle>
                      <p className="text-muted-foreground text-sm mb-4">
                        Inscrivez-vous à un cours et commencez votre apprentissage.
                      </p>
                      <Link to={ROUTES.COURSES}>
                        <Button>Parcourir les cours</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {inProgressCourses.map((course) => (
                      <Card key={course.courseId}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-base line-clamp-2">{course.title}</CardTitle>
                            {course.category && (
                              <Badge variant="outline" className="shrink-0 text-xs">{course.category}</Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div>
                              <div className="flex items-center justify-between text-sm mb-2">
                                <span className="text-muted-foreground">{course.description}</span>
                                <span className="font-medium text-primary">{course.value}%</span>
                              </div>
                              <Progress value={course.value} className="h-2" />
                            </div>
                            <Link to={`/course/${course.courseId}`}>
                              <Button size="sm" className="w-full gap-2">
                                <Play className="w-4 h-4" />
                                Continuer
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === "completed" && (
              <>
                {completedCourses.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <CheckCircle2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <CardTitle className="mb-2">Aucun cours terminé</CardTitle>
                      <p className="text-muted-foreground text-sm">
                        Vos cours terminés apparaîtront ici.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {completedCourses.map((course) => (
                      <Card key={course.courseId}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-base line-clamp-2">{course.title}</CardTitle>
                            <Badge className="bg-green-500 shrink-0 text-xs gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Terminé
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <p className="text-sm text-muted-foreground">{course.description}</p>
                            <Link to={`/course/${course.courseId}`}>
                              <Button size="sm" variant="outline" className="w-full gap-2">
                                <BookOpenCheck className="w-4 h-4" />
                                Lire
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
