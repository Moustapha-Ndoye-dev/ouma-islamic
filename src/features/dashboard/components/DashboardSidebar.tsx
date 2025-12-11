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
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserAvatar } from "@/components/shared/components/UserAvatar";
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
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const links = getLinksByRole(role);

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-serif font-bold text-foreground">Al-Quran</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <UserAvatar src={userAvatar} name={userName} size="md" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{userName}</p>
            <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
              {getRoleLabel(role)}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setIsMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-border">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full transition-all text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span>Déconnexion</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button - visible only on mobile */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-3 left-3 z-50 lg:hidden"
        onClick={() => setIsMobileOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex h-screen sticky top-0 w-60 bg-card border-r border-border flex-col">
        <SidebarContent />
      </aside>
    </>
  );
};
