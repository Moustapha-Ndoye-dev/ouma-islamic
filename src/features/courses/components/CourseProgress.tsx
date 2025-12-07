import { Trophy, Clock, BookOpen } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface CourseProgressProps {
  progress: number;
  completedLessons: number;
  totalLessons: number;
  totalDuration: string;
}

const CourseProgress = ({ progress, completedLessons, totalLessons, totalDuration }: CourseProgressProps) => {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className="font-serif font-semibold text-lg mb-4">Votre progression</h3>
      
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progression globale</span>
          <span className="font-medium text-primary">{progress}%</span>
        </div>
        <Progress value={progress} className="h-3" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-3 bg-accent/50 rounded-lg">
          <Trophy className="w-5 h-5 mx-auto mb-1 text-primary" />
          <p className="text-lg font-semibold text-foreground">{completedLessons}</p>
          <p className="text-xs text-muted-foreground">Terminées</p>
        </div>
        <div className="text-center p-3 bg-accent/50 rounded-lg">
          <BookOpen className="w-5 h-5 mx-auto mb-1 text-primary" />
          <p className="text-lg font-semibold text-foreground">{totalLessons}</p>
          <p className="text-xs text-muted-foreground">Leçons</p>
        </div>
        <div className="text-center p-3 bg-accent/50 rounded-lg">
          <Clock className="w-5 h-5 mx-auto mb-1 text-primary" />
          <p className="text-lg font-semibold text-foreground">{totalDuration}</p>
          <p className="text-xs text-muted-foreground">Durée</p>
        </div>
      </div>
    </div>
  );
};

export default CourseProgress;
