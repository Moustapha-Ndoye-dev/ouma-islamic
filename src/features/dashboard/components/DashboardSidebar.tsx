import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  LogOut,
  Users,
  GraduationCap,
  FileText,
  Bell,
  MessageSquare,
  Award,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/shared/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { useState } from "react";

type UserRole = "student" | "teacher" | "admin";

interface SidebarProps {
  role: UserRole;
  userName: string;
  userEmail: string;
  userAvatar?: string;
}

const studentLinks = [
  { icon: LayoutDashboard, label: "Tableau de bord", path: "/dashboard" },
  { icon: BookOpen, label: "Mes cours", path: "/dashboard/courses" },
  { icon: Calendar, label: "Planning", path: "/dashboard/schedule" },
  { icon: BarChart3, label: "Progression", path: "/dashboard/progress" },
  { icon: Award, label: "Certificats", path: "/dashboard/certificates" },
  { icon: MessageSquare, label: "Messages", path: "/dashboard/messages" },
];

const teacherLinks = [
  { icon: LayoutDashboard, label: "Tableau de bord", path: "/dashboard" },
  { icon: Users, label: "Mes étudiants", path: "/dashboard/students" },
  { icon: BookOpen, label: "Mes cours", path: "/dashboard/courses" },
  { icon: Calendar, label: "Planning", path: "/dashboard/schedule" },
  { icon: FileText, label: "Évaluations", path: "/dashboard/evaluations" },
  { icon: MessageSquare, label: "Messages", path: "/dashboard/messages" },
];

const adminLinks = [
  { icon: LayoutDashboard, label: "Tableau de bord", path: "/dashboard" },
  { icon: Users, label: "Utilisateurs", path: "/dashboard/users" },
  { icon: GraduationCap, label: "Professeurs", path: "/dashboard/teachers" },
  { icon: BookOpen, label: "Cours", path: "/dashboard/courses" },
  { icon: BarChart3, label: "Statistiques", path: "/dashboard/stats" },
  { icon: Bell, label: "Notifications", path: "/dashboard/notifications" },
  { icon: Settings, label: "Paramètres", path: "/dashboard/settings" },
];

const getLinksByRole = (role: UserRole) => {
  switch (role) {
    case "student":
      return studentLinks;
    case "teacher":
      return teacherLinks;
    case "admin":
      return adminLinks;
  }
};

const getRoleLabel = (role: UserRole) => {
  switch (role) {
    case "student":
      return "Étudiant";
    case "teacher":
      return "Professeur";
    case "admin":
      return "Administrateur";
  }
};

export const DashboardSidebar = ({ role, userName, userEmail, userAvatar }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const links = getLinksByRole(role);

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 bg-card border-r border-border flex flex-col transition-all duration-300",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-foreground">Al-Quran</span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", isCollapsed && "mx-auto")}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* User Info */}
      <div className={cn("p-4 border-b border-border", isCollapsed && "flex justify-center")}>
        {isCollapsed ? (
          <UserAvatar src={userAvatar} name={userName} size="md" />
        ) : (
          <div className="flex items-center gap-3">
            <UserAvatar src={userAvatar} name={userName} size="lg" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{userName}</p>
              <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
                {getRoleLabel(role)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                isCollapsed && "justify-center px-2"
              )}
              title={isCollapsed ? link.label : undefined}
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{link.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-border">
        <button
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-all text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
            isCollapsed && "justify-center px-2"
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
};
