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
    <div className="p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <BookOpen className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm truncate">{title}</h4>
          <p className="text-xs text-muted-foreground">
            {lessonsCompleted}/{totalLessons} leçons
          </p>
        </div>
      </div>
      
      <div className="mt-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">Progression</span>
          <span className="font-medium text-primary">{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: "var(--gradient-primary)" }}
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground truncate flex-1 mr-2">
          Prochaine: <span className="text-foreground">{nextLesson}</span>
        </p>
        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
          <Play className="w-3 h-3" />
          Continuer
        </Button>
      </div>
    </div>
  );
};
