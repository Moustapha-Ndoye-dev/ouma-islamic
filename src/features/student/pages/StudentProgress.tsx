import { useQuery } from "@tanstack/react-query";
import { BookOpen, BookOpenCheck, Loader2, Play } from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { enrollmentService } from "@/services/api.enrollment.service";
import { lessonProgressService } from "@/services/api.lesson-progress.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { courseService } from "@/services/api.course.service";
import { ROUTES } from "@/config/routes";

interface LessonProgress {
  id: number;
  course_id: number;
  lesson_id: number;
  progress_percentage: number;
  is_completed: boolean;
}

const StudentProgress = () => {
  const currentUser = useCurrentUser();

  // Load enrollments
  const { data: enrollmentsResponse, isLoading: isLoadingEnrollments } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
    staleTime: 30_000,
  });

  // Load all courses to identify Quran courses
  const { data: allCoursesResponse } = useQuery({
    queryKey: ["courses", "all"],
    queryFn: () => courseService.getCourses(),
    staleTime: 60_000,
  });

  const allCourses = allCoursesResponse?.data || [];
  const quranCourseIds = allCourses.filter((c) => c.surah_id).map((c) => c.id);

  // Load lesson progress
  const { data: progressResponse, isLoading: isLoadingProgress } = useQuery({
    queryKey: ["lesson-progress", "student"],
    queryFn: () => lessonProgressService.getProgress(),
    staleTime: 30_000,
  });

  // Load Quran verse progress
  const { data: quranProgressResponse, isLoading: isLoadingQuranProgress } = useQuery({
    queryKey: ["quran-verse-progress", "student"],
    queryFn: () => quranVerseProgressService.getProgress(),
    enabled: quranCourseIds.length > 0,
    staleTime: 30_000,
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
    enabled: quranCourseIds.length > 0,
  });

  const enrollments = enrollmentsResponse?.data || [];
  const progress = progressResponse?.data || [];
  const activeEnrollments = enrollments.filter((e) => e.status === "active");

  if (isLoadingEnrollments || isLoadingProgress || isLoadingQuranProgress) {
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
              <h1 className="text-lg font-bold">Ma Progression</h1>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Course Progress - Main content of this page */}
          <Card>
            <CardHeader>
              <CardTitle>Progression par cours</CardTitle>
            </CardHeader>
            <CardContent>
              {activeEnrollments.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">Aucun cours en cours</p>
                  <Link to={ROUTES.COURSES}>
                    <Button variant="outline">Parcourir les cours</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {activeEnrollments.map((enrollment) => {
                    const isQuranCourse = quranCourseIds.includes(enrollment.course_id);

                    let progressValue = 0;
                    let description = "";

                    if (isQuranCourse) {
                      // Get Quran stats for this course
                      const quranStats = quranStatsResponses?.find((s) => s.courseId === enrollment.course_id)?.stats;
                      if (quranStats) {
                        progressValue = quranStats.progress_percentage;
                        description = `${quranStats.memorized_verses} / ${quranStats.total_verses} versets mémorisés`;
                      }
                    } else {
                      // Get lesson progress for this course
                      const courseProgresses = progress.filter(
                        (p: LessonProgress) => p.course_id === enrollment.course_id
                      );
                      const completedCount = courseProgresses.filter((p: LessonProgress) => p.is_completed).length;
                      progressValue = courseProgresses.length > 0
                        ? Math.round(
                          courseProgresses.reduce((acc: number, p: LessonProgress) => acc + (p.progress_percentage || 0), 0) /
                          courseProgresses.length
                        )
                        : 0;
                      description = `${completedCount} leçons complétées`;
                    }

                    return (
                      <div key={enrollment.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{enrollment.course?.title || "Cours"}</h4>
                            <p className="text-sm text-muted-foreground">
                              {description}
                            </p>
                          </div>
                          <span className="text-lg font-bold text-primary">{progressValue}%</span>
                        </div>
                        <Progress value={progressValue} className="h-2" />
                        <div className="pt-2">
                          <Link to={`/course/${enrollment.course_id}`}>
                            <Button variant="outline" size="sm" className="w-full gap-2">
                              {progressValue >= 100 ? (
                                <><BookOpenCheck className="w-4 h-4" />Lire</>
                              ) : progressValue > 0 ? (
                                <><Play className="w-4 h-4" />Continuer le cours</>
                              ) : (
                                <><Play className="w-4 h-4" />Commencer le cours</>
                              )}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default StudentProgress;
