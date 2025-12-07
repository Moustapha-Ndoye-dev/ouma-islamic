import { BookOpen, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CourseProgressCardProps {
  title: string;
  progress: number;
  lessonsCompleted: number;
  totalLessons: number;
  nextLesson: string;
  image?: string;
}

export const CourseProgressCard = ({
  title,
  progress,
  lessonsCompleted,
  totalLessons,
  nextLesson,
}: CourseProgressCardProps) => {
  return (
    <div className="neu-card p-5">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-xl neu-inset flex items-center justify-center flex-shrink-0">
          <BookOpen className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold truncate">{title}</h4>
          <p className="text-sm text-muted-foreground">
            {lessonsCompleted}/{totalLessons} leçons
          </p>
          
          {/* Progress bar */}
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Progression</span>
              <span className="font-medium text-primary">{progress}%</span>
            </div>
            <div className="h-2 rounded-full neu-inset overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: "var(--gradient-primary)" }}
              />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Prochaine: <span className="text-foreground">{nextLesson}</span>
            </p>
            <Button size="sm" className="h-8 gap-1.5">
              <Play className="w-3 h-3" />
              Continuer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
