import { Check, Lock, Play, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lesson } from "../types";

interface LessonListProps {
  lessons: Lesson[];
  currentLessonId: string;
  onSelectLesson: (lesson: Lesson) => void;
}

const LessonList = ({ lessons, currentLessonId, onSelectLesson }: LessonListProps) => {
  return (
    <div className="space-y-2">
      <h3 className="font-serif font-semibold text-lg mb-4">Contenu du cours</h3>
      {lessons.map((lesson, index) => (
        <button
          key={lesson.id}
          onClick={() => !lesson.isLocked && onSelectLesson(lesson)}
          disabled={lesson.isLocked}
          className={cn(
            "w-full p-4 rounded-lg text-left transition-all flex items-center gap-4",
            lesson.isLocked
              ? "bg-muted/50 cursor-not-allowed opacity-60"
              : currentLessonId === lesson.id
              ? "bg-primary/10 border border-primary/30"
              : "bg-card hover:bg-accent border border-transparent"
          )}
        >
          {/* Status icon */}
          <div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              lesson.isCompleted
                ? "bg-primary text-primary-foreground"
                : lesson.isLocked
                ? "bg-muted text-muted-foreground"
                : currentLessonId === lesson.id
                ? "bg-primary text-primary-foreground"
                : "bg-accent text-accent-foreground"
            )}
          >
            {lesson.isCompleted ? (
              <Check className="w-5 h-5" />
            ) : lesson.isLocked ? (
              <Lock className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </div>

          {/* Lesson info */}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">
              {index + 1}. {lesson.title}
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Clock className="w-3 h-3" />
              <span>{lesson.duration}</span>
            </div>
          </div>

          {/* Completion badge */}
          {lesson.isCompleted && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
              Terminé
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

export default LessonList;
