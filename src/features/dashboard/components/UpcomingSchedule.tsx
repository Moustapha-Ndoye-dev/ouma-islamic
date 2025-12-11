import { Calendar, Clock, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/components/UserAvatar";

interface ScheduleItem {
  id: string;
  title: string;
  time: string;
  date: string;
  type: "live" | "recorded" | "session";
  instructor?: string;
  instructorAvatar?: string;
}

interface UpcomingScheduleProps {
  items: ScheduleItem[];
}

const typeLabels = {
  live: { label: "En direct", className: "bg-destructive/10 text-destructive" },
  recorded: { label: "Enregistré", className: "bg-accent text-accent-foreground" },
  session: { label: "Session", className: "bg-primary/10 text-primary" },
};

export const UpcomingSchedule = ({ items }: UpcomingScheduleProps) => {
  return (
    <div className="neu-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Planning
        </h3>
        <Button variant="ghost" size="sm" className="text-primary">
          Voir tout
        </Button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50"
          >
            <div className="w-12 h-12 rounded-lg neu-inset flex items-center justify-center flex-shrink-0">
              <Video className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-sm truncate">{item.title}</h4>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeLabels[item.type].className}`}>
                  {typeLabels[item.type].label}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.time}
                </span>
                <span>{item.date}</span>
              </div>
              {item.instructor && (
                <div className="flex items-center gap-2 mt-2">
                  <UserAvatar name={item.instructor} src={item.instructorAvatar} size="sm" />
                  <span className="text-xs text-muted-foreground">{item.instructor}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
