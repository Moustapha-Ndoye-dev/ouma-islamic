import { BookOpen, Clock, Award, TrendingUp, Bell } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { CourseProgressCard } from "../components/CourseProgressCard";
import { Button } from "@/components/ui/button";

const StudentDashboard = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="student"
        userName="Fatima Diallo"
        userEmail="fatima@example.com"
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Tableau de bord</h1>
              <p className="text-sm text-muted-foreground">Bienvenue, Fatima 👋</p>
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                3
              </span>
            </Button>
          </div>
        </header>

        <div className="p-6 lg:p-8 space-y-8">
          <div className="flex flex-wrap gap-2 border-b border-border pb-4">
            <StatCard title="Cours" value={3} icon={BookOpen} iconColor="primary" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Heures" value="24h" icon={Clock} iconColor="gold" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Badges" value={7} icon={Award} iconColor="accent" />
            <div className="w-px bg-border hidden sm:block" />
            <StatCard title="Progression" value="68%" icon={TrendingUp} iconColor="primary" />
          </div>

          <section>
            <h2 className="font-semibold text-lg mb-4">Mes cours</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              <CourseProgressCard
                title="Initiation à la lecture du Coran"
                progress={75}
                lessonsCompleted={18}
                totalLessons={24}
                nextLesson="Les règles du Noon Sakinah"
              />
              <CourseProgressCard
                title="Mémorisation : Juz Amma"
                progress={45}
                lessonsCompleted={17}
                totalLessons={37}
                nextLesson="Sourate Al-Qadr"
              />
              <CourseProgressCard
                title="Tajwid Intermédiaire"
                progress={20}
                lessonsCompleted={3}
                totalLessons={15}
                nextLesson="Al-Madd Al-Asli"
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
