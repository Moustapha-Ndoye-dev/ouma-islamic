/**
 * Student Enrollments Page
 * Page for students to view their course enrollments and start courses
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Calendar, CheckCircle2, XCircle, Clock, Play, Loader2, Lock, BookOpenCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link, useNavigate } from "react-router-dom";
import { enrollmentService, Enrollment } from "@/services/api.enrollment.service";
import { courseService } from "@/services/api.course.service";
import { lessonProgressService } from "@/services/api.lesson-progress.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { ROUTES } from "@/config/routes";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useToast } from "@/hooks/use-toast";

const StudentEnrollments = () => {
  const currentUser = useCurrentUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: enrollmentsResponse, isFetching: isFetchingEnrollments } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
  });

  const enrollments = enrollmentsResponse?.data || [];

  // Load course details for each enrollment
  const { data: coursesData } = useQuery({
    queryKey: ["courses", "enrollments"],
    queryFn: async () => {
      const courseIds = enrollments.map((e) => e.course_id);
      const courses = await Promise.all(
        courseIds.map((id) => courseService.getCourse(id))
      );
      return courses.map((c) => c.data).filter(Boolean);
    },
    enabled: enrollments.length > 0,
  });

  // Load ALL courses (for next surah logic)
  const { data: allCoursesResponse } = useQuery({
    queryKey: ["courses", "all"],
    queryFn: () => courseService.getCourses(),
  });

  const allCourses = allCoursesResponse?.data || [];
  const quranCourseIds = allCourses.filter((c) => c.surah_id).map((c) => c.id);

  // Load lesson progress to check if courses have been started
  const { data: progressResponse, isFetching: isFetchingProgress } = useQuery({
    queryKey: ["lesson-progress", "enrollments"],
    queryFn: () => lessonProgressService.getProgress(),
    enabled: enrollments.length > 0,
  });

  // Load Quran verse progress for courses with surah_id
  const { data: quranProgressResponse, isFetching: isFetchingQuranProgress } = useQuery({
    queryKey: ["quran-verse-progress", "enrollments"],
    queryFn: () => quranVerseProgressService.getProgress(),
    enabled: enrollments.length > 0,
  });

  // Load Quran stats for each enrolled Quran course
  const enrolledQuranCourseIds = enrollments
    .filter((e) => quranCourseIds.includes(e.course_id))
    .map((e) => e.course_id);

  const { data: quranStatsResponses } = useQuery({
    queryKey: ["quran-stats", enrolledQuranCourseIds],
    queryFn: async () => {
      const statsPromises = enrolledQuranCourseIds.map(async (id) => {
        try {
          const response = await quranVerseProgressService.getStats(id);
          return { courseId: id, stats: response.data };
        } catch {
          return { courseId: id, stats: null };
        }
      });
      return Promise.all(statsPromises);
    },
    enabled: enrolledQuranCourseIds.length > 0,
  });

  const allProgress = progressResponse?.data || [];
  const quranProgress = quranProgressResponse?.data || [];

  // Create a map of course_id -> has progress
  const courseHasProgress = new Map<number, boolean>();
  allProgress.forEach((p: any) => {
    if (!courseHasProgress.has(p.course_id)) {
      courseHasProgress.set(p.course_id, true);
    }
  });
  quranProgress.forEach((p: any) => {
    if (!courseHasProgress.has(p.course_id)) {
      courseHasProgress.set(p.course_id, true);
    }
  });

  // Helper: get progress for a specific course
  const getCourseProgress = (courseId: number) => {
    const isQuranCourse = quranCourseIds.includes(courseId);
    if (isQuranCourse) {
      const stats = quranStatsResponses?.find((s) => s.courseId === courseId)?.stats;
      if (stats && stats.total_verses > 0) {
        return {
          value: stats.progress_percentage,
          label: `${stats.memorized_verses}/${stats.total_verses} versets`,
          isCompleted: stats.progress_percentage >= 100,
        };
      }
      return { value: 0, label: "", isCompleted: false };
    } else {
      const courseProgress = allProgress.filter((p: any) => p.course_id === courseId);
      const completed = courseProgress.filter((p: any) => p.is_completed).length;
      const pct = courseProgress.length > 0
        ? Math.round(courseProgress.reduce((acc: number, p: any) => acc + (p.progress_percentage || 0), 0) / courseProgress.length)
        : 0;
      return { value: pct, label: `${completed} leçons`, isCompleted: pct >= 100 };
    }
  };

  // Calculate stats based on REAL progress, not enrollment.status
  const enrollmentProgresses = enrollments.map((e) => ({
    enrollment: e,
    progress: getCourseProgress(e.course_id),
  }));
  const realCompletedCount = enrollmentProgresses.filter((ep) => ep.progress.isCompleted).length;
  const realActiveCount = enrollments.filter((e) => e.status === "active" || e.status === "completed").length - realCompletedCount;

  const getCourseById = (courseId: number) => {
    return coursesData?.find((c) => c.id === courseId);
  };

  // Build list of next surahs available to enroll in
  const nextSurahsToEnroll = (() => {
    const result: { course: any; isUnlocked: boolean; afterCourseTitle: string }[] = [];
    const enrolledSurahIds = new Set<number>();

    // Collect all enrolled surah IDs
    enrollments.forEach((e) => {
      const course = allCourses.find((c) => c.id === e.course_id);
      if (course?.surah_id) enrolledSurahIds.add(course.surah_id);
    });

    // For each enrolled Quran course, check if the next surah is available
    enrollments.forEach((e) => {
      const course = allCourses.find((c) => c.id === e.course_id);
      if (!course?.surah_id) return;

      const nextSurahId = course.surah_id + 1;
      // Skip if already enrolled in next surah
      if (enrolledSurahIds.has(nextSurahId)) return;

      const nextCourse = allCourses.find((c) => c.surah_id === nextSurahId);
      if (!nextCourse) return;

      // Avoid duplicates
      if (result.some((r) => r.course.id === nextCourse.id)) return;

      const prog = getCourseProgress(e.course_id);
      result.push({
        course: nextCourse,
        isUnlocked: prog.isCompleted,
        afterCourseTitle: course.title,
      });
    });

    return result;
  })();

  // Mutation pour commencer un cours
  const startCourseMutation = useMutation({
    mutationFn: async (courseId: number) => {
      return courseService.startCourse(courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-progress"] });
      queryClient.invalidateQueries({ queryKey: ["lesson-progress", "enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["courses", "student"] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["quran-verse-progress"] });
      queryClient.invalidateQueries({ queryKey: ["quran-stats"] });
      toast({
        title: "Cours commencé",
        description: "Vous pouvez maintenant accéder au cours.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors du démarrage du cours.",
        variant: "destructive",
      });
    },
  });

  // Mutation pour s'inscrire a un cours
  const enrollMutation = useMutation({
    mutationFn: (courseId: number) => courseService.enrollInCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      toast({
        title: "Inscrit !",
        description: "Inscription réussie au cours suivant.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de l'inscription.",
        variant: "destructive",
      });
    },
  });

  const handleStartCourse = (courseId: number) => {
    startCourseMutation.mutate(courseId);
  };

  const getStatusBadge = (status: Enrollment["status"]) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="default" className="bg-blue-500">
            <Clock className="mr-1 h-3 w-3" />
            Actif
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Terminé
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="secondary">
            <XCircle className="mr-1 h-3 w-3" />
            Annulé
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Wait for ALL data before rendering
  const isAllDataLoading = isFetchingEnrollments
    || (enrollments.length > 0 && isFetchingProgress)
    || (enrollments.length > 0 && isFetchingQuranProgress);

  if (isAllDataLoading) {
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
              <h1 className="text-lg font-bold">Mes Inscriptions</h1>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Summary Stats */}
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="default" className="bg-blue-500 gap-1 text-sm py-1">
              <Clock className="w-3 h-3" /> {realActiveCount} en cours
            </Badge>
            <Badge variant="default" className="bg-green-500 gap-1 text-sm py-1">
              <CheckCircle2 className="w-3 h-3" /> {realCompletedCount} terminé{realCompletedCount > 1 ? "s" : ""}
            </Badge>
            {enrollments.filter((e) => e.status === "cancelled").length > 0 && (
              <Badge variant="secondary" className="gap-1 text-sm py-1">
                <XCircle className="w-3 h-3" /> {enrollments.filter((e) => e.status === "cancelled").length} annulé{enrollments.filter((e) => e.status === "cancelled").length > 1 ? "s" : ""}
              </Badge>
            )}
            <div className="flex-1" />
            <Link to={ROUTES.STUDENT_COURSES}>
              <Button variant="outline" size="sm" className="gap-2">
                <BookOpen className="w-4 h-4" /> Explorer les cours
              </Button>
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle className="mb-2">Aucune inscription</CardTitle>
                <CardDescription className="mb-4">
                  Vous n'êtes inscrit à aucun cours pour le moment.
                </CardDescription>
                <Button asChild>
                  <Link to={ROUTES.COURSES}>Parcourir les cours</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enrollment) => {
                const course = getCourseById(enrollment.course_id);
                const hasProgress = courseHasProgress.get(enrollment.course_id);
                const prog = getCourseProgress(enrollment.course_id);

                return (
                  <Card key={enrollment.id} className="flex flex-col">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg line-clamp-2">
                            {course?.title || enrollment.course?.title || "Cours"}
                          </CardTitle>
                          {course?.category && (
                            <Badge variant="outline" className="mt-2">
                              {course.category.name}
                            </Badge>
                          )}
                        </div>
                        {prog.isCompleted ? (
                          <Badge variant="default" className="bg-green-500">
                            <CheckCircle2 className="mr-1 h-3 w-3" /> Terminé
                          </Badge>
                        ) : (
                          getStatusBadge(enrollment.status)
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <div className="space-y-3 flex-1">
                        {course && (
                          <div className="text-sm text-muted-foreground">
                            <p className="line-clamp-2">{course.description}</p>
                          </div>
                        )}
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
                          <span>Inscrit le {new Date(enrollment.enrolled_at).toLocaleDateString("fr-FR")}</span>
                        </div>
                        {enrollment.completed_at && (
                          <div className="flex items-center text-sm text-muted-foreground">
                            <CheckCircle2 className="mr-2 h-4 w-4 flex-shrink-0" />
                            <span>Terminé le {new Date(enrollment.completed_at).toLocaleDateString("fr-FR")}</span>
                          </div>
                        )}

                        {/* Progress bar (only if in progress, not completed) */}
                        {hasProgress && !prog.isCompleted && prog.value > 0 && (
                          <div>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-muted-foreground">{prog.label}</span>
                              <span className="font-medium text-primary">{prog.value}%</span>
                            </div>
                            <Progress value={prog.value} className="h-2" />
                          </div>
                        )}
                      </div>
                      <div className="pt-4 mt-auto">
                        {prog.isCompleted ? (
                          // Completed → Lire button
                          <Button className="w-full gap-2" variant="outline" asChild>
                            <Link to={`/course/${enrollment.course_id}`}>
                              <BookOpenCheck className="w-4 h-4" />
                              Lire
                            </Link>
                          </Button>
                        ) : hasProgress ? (
                          // Has progress → Continuer button
                          <Button
                            className="w-full gap-2"
                            asChild
                            disabled={enrollment.status === "cancelled"}
                          >
                            <Link to={`/course/${enrollment.course_id}`}>
                              <Play className="w-4 h-4" />
                              Continuer le cours
                            </Link>
                          </Button>
                        ) : (
                          // No progress → Commencer button
                          <Button
                            className="w-full gap-2"
                            disabled={enrollment.status === "cancelled" || startCourseMutation.isPending}
                            onClick={() => handleStartCourse(enrollment.course_id)}
                          >
                            {startCourseMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Démarrage...
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4" />
                                Commencer le cours
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Prochaines sourates section */}
          {nextSurahsToEnroll.length > 0 && (
            <section className="mt-6">
              <h2 className="font-semibold text-lg mb-4">Prochaines sourates</h2>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {nextSurahsToEnroll.map((item) => (
                  <Card key={item.course.id} className={`border-dashed ${item.isUnlocked ? "border-green-500/40 bg-green-500/5" : "border-muted-foreground/20 opacity-60"}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.isUnlocked ? "bg-green-500/10" : "bg-muted"}`}>
                          {item.isUnlocked ? (
                            <BookOpen className="w-5 h-5 text-green-500" />
                          ) : (
                            <Lock className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm line-clamp-1">{item.course.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.isUnlocked
                              ? "Disponible — inscrivez-vous !"
                              : `Terminez « ${item.afterCourseTitle} » pour débloquer`}
                          </p>
                        </div>
                        {item.isUnlocked ? (
                          <Button
                            size="sm"
                            className="gap-1 shrink-0"
                            onClick={() => enrollMutation.mutate(item.course.id)}
                            disabled={enrollMutation.isPending}
                          >
                            {enrollMutation.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>S'inscrire</>
                            )}
                          </Button>
                        ) : (
                          <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentEnrollments;
