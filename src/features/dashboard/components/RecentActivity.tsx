import { Activity, BookOpen, Award, MessageSquare, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "lesson" | "achievement" | "message" | "completion";
  title: string;
  description: string;
  time: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

const activityIcons = {
  lesson: BookOpen,
  achievement: Award,
  message: MessageSquare,
  completion: CheckCircle,
};

const activityColors = {
  lesson: "bg-primary/10 text-primary",
  achievement: "bg-gold/10 text-gold",
  message: "bg-accent text-accent-foreground",
  completion: "bg-primary/10 text-primary",
};

export const RecentActivity = ({ activities }: RecentActivityProps) => {
  return (
    <div className="neu-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Activité récente</h3>
      </div>

      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activityIcons[activity.type];
          return (
            <div key={activity.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", activityColors[activity.type])}>
                  <Icon className="w-4 h-4" />
                </div>
                {index < activities.length - 1 && (
                  <div className="w-0.5 flex-1 bg-border mt-2" />
                )}
              </div>
              <div className="flex-1 pb-4">
                <p className="font-medium text-sm">{activity.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
