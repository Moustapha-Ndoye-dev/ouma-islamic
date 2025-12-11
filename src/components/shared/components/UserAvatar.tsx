import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const getAvatarColor = (name: string) => {
  const colors = [
    "bg-primary/20 text-primary",
    "bg-gold/20 text-gold",
    "bg-accent text-accent-foreground",
    "bg-secondary text-secondary-foreground",
  ];
  const index = name.length % colors.length;
  return colors[index];
};

export const UserAvatar = ({ src, name, size = "md", className }: UserAvatarProps) => {
  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className={cn(getAvatarColor(name), "font-semibold")}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
};
