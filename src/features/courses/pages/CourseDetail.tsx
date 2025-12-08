import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, User, Star, Clock, BarChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import VideoPlayer from "../components/VideoPlayer";
import LessonList from "../components/LessonList";
import CourseProgress from "../components/CourseProgress";
import AudioRecitationPlayer from "../components/AudioRecitationPlayer";
import { mockCourses, type Lesson } from "../types";

const CourseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const course = mockCourses.find((c) => c.id === id);

  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(
    course?.lessons.find((l) => !l.isCompleted && !l.isLocked) || course?.lessons[0] || null
  );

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

  const completedLessons = course.lessons.filter((l) => l.isCompleted).length;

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
              <VideoPlayer thumbnail={course.thumbnail} title={currentLesson?.title || course.title} />

              {/* Audio Recitation Player */}
              <AudioRecitationPlayer 
                lessonTitle={currentLesson?.title || course.title}
                reciterName={course.instructor}
              />

              {/* Current lesson info */}
              {currentLesson && (
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        {course.category}
                      </Badge>
                      <h1 className="text-2xl font-serif font-bold text-foreground">
                        {currentLesson.title}
                      </h1>
                    </div>
                    <Button className="shrink-0">
                      {currentLesson.isCompleted ? "Revoir" : "Marquer comme terminé"}
                    </Button>
                  </div>
                  <p className="text-muted-foreground">{currentLesson.description}</p>

                  {/* Instructor */}
                  <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{course.instructor}</p>
                      <p className="text-sm text-muted-foreground">Instructeur</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Course overview */}
              <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="text-xl font-serif font-bold mb-4">À propos de ce cours</h2>
                <p className="text-muted-foreground mb-6">{course.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    <span className="text-sm text-foreground">{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart className="w-5 h-5 text-primary" />
                    <span className="text-sm text-foreground">{course.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-primary" fill="currentColor" />
                    <span className="text-sm text-foreground">4.9 (128 avis)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    <span className="text-sm text-foreground">1,234 étudiants</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Progress */}
              <CourseProgress
                progress={course.progress}
                completedLessons={completedLessons}
                totalLessons={course.lessonsCount}
                totalDuration={course.duration}
              />

              {/* Lessons list */}
              <div className="bg-card border border-border rounded-xl p-6">
                <LessonList
                  lessons={course.lessons}
                  currentLessonId={currentLesson?.id || ""}
                  onSelectLesson={setCurrentLesson}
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
