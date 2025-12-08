import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: "primary" | "gold" | "accent" | "destructive";
}

const iconColorClasses = {
  primary: "text-primary",
  gold: "text-gold",
  accent: "text-accent-foreground",
  destructive: "text-destructive",
};

export const StatCard = ({
  title,
  value,
  icon: Icon,
  iconColor = "primary",
}: StatCardProps) => {
  return (
    <div className="flex items-center gap-3 py-3 px-4">
      <Icon className={cn("w-5 h-5", iconColorClasses[iconColor])} />
      <div>
        <p className="text-xs text-muted-foreground">{title}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );
};
