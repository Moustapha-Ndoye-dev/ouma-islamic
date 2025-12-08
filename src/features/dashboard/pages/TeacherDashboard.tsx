import { Users, BookOpen, Calendar, Star, Bell, Plus } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/shared/components/UserAvatar";

const students = [
  { id: "1", name: "Fatima Diallo", progress: 75, course: "Tajwid" },
  { id: "2", name: "Ahmed Ben Salem", progress: 60, course: "Mémorisation" },
  { id: "3", name: "Khadija Ouédraogo", progress: 90, course: "Tajwid" },
];

const TeacherDashboard = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="teacher"
        userName="Sheikh Ahmad"
        userEmail="sheikh.ahmad@academy.com"
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Espace Professeur</h1>
              <p className="text-sm text-muted-foreground">Gérez vos cours</p>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Nouveau cours</span>
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  5
                </span>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-8 space-y-8">
          <div className="flex flex-wrap gap-2 border-b border-border pb-4">
            <StatCard title="Étudiants" value={48} icon={Users} iconColor="primary" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Cours" value={6} icon={BookOpen} iconColor="gold" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Sessions" value={12} icon={Calendar} iconColor="accent" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Note" value="4.9" icon={Star} iconColor="gold" />
          </div>

          <section>
            <h2 className="font-semibold mb-4">Mes étudiants</h2>
            <div className="space-y-2">
              {students.map((student) => (
                <div key={student.id} className="flex items-center gap-4 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                  <UserAvatar name={student.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{student.name}</p>
                    <p className="text-xs text-muted-foreground">{student.course}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${student.progress}%`, background: "var(--gradient-primary)" }}
                      />
                    </div>
                    <span className="text-sm font-medium w-10">{student.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
