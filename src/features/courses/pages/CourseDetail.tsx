import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, User, Star, Clock, BarChart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import VideoPlayer from "../components/VideoPlayer";
import LessonList from "../components/LessonList";
import CourseProgress from "../components/CourseProgress";
import { courseService } from "@/services/api.course.service";
import { lessonService } from "@/services/api.lesson.service";
import type { Lesson as ApiLesson } from "@/services/api.lesson.service";

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();

  // Load course
  const { data: courseResponse, isLoading: isLoadingCourse } = useQuery({
    queryKey: ["course", id],
    queryFn: () => courseService.getCourse(Number(id!)),
    enabled: !!id,
  });

  // Load lessons for this course
  const { data: lessonsResponse, isLoading: isLoadingLessons } = useQuery({
    queryKey: ["lessons", id],
    queryFn: () => lessonService.getLessons(Number(id!)),
    enabled: !!id,
  });

  const course = courseResponse?.data;
  const lessons = lessonsResponse?.data || [];

  const [currentLesson, setCurrentLesson] = useState<ApiLesson | null>(
    lessons.find((l) => !l.is_locked) || lessons[0] || null
  );

  if (isLoadingCourse || isLoadingLessons) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
  const completedLessons = 0; // TODO: Get from lesson progress API

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20 pb-16">
        {/* Breadcrumb */}
        <div className="container mx-auto px-6 lg:px-8 py-4">
          <Link
            to="/#cours"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux cours
          </Link>
        </div>

        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video player */}
              <VideoPlayer thumbnail={course.thumbnail || undefined} title={currentLesson?.title || course.title} />

              {/* Current lesson info */}
              {currentLesson && (
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        {course.category?.name || "Non catégorisé"}
                      </Badge>
                      <h1 className="text-2xl font-serif font-bold text-foreground">
                        {currentLesson.title}
                      </h1>
                    </div>
                    <Button className="shrink-0">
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
              <div className="bg-card border border-border rounded-xl p-6">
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
              {/* Progress */}
              <CourseProgress
                progress={0} // TODO: Get from lesson progress API
                completedLessons={completedLessons}
                totalLessons={course.lessons_count || lessons.length}
                totalDuration={course.duration || "N/A"}
              />

              {/* Lessons list */}
              <div className="bg-card border border-border rounded-xl p-6">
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
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CourseDetail;
