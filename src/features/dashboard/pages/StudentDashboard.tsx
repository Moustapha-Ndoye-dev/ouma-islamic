import { BookOpen, Clock, Award, TrendingUp, Bell } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { CourseProgressCard } from "../components/CourseProgressCard";
import { UpcomingSchedule } from "../components/UpcomingSchedule";
import { RecentActivity } from "../components/RecentActivity";
import { Button } from "@/components/ui/button";

const mockSchedule = [
  {
    id: "1",
    title: "Tajwid - Leçon 12",
    time: "14:00",
    date: "Aujourd'hui",
    type: "live" as const,
    instructor: "Sheikh Ahmad",
  },
  {
    id: "2",
    title: "Mémorisation Sourate Al-Kahf",
    time: "16:30",
    date: "Demain",
    type: "session" as const,
    instructor: "Ustadh Omar",
  },
];

const mockActivities = [
  {
    id: "1",
    type: "completion" as const,
    title: "Leçon terminée",
    description: "Vous avez complété la leçon 11 de Tajwid",
    time: "Il y a 2 heures",
  },
  {
    id: "2",
    type: "achievement" as const,
    title: "Nouveau badge obtenu!",
    description: "Badge 'Première semaine' débloqué",
    time: "Hier",
  },
  {
    id: "3",
    type: "message" as const,
    title: "Message de votre professeur",
    description: "Sheikh Ahmad vous a envoyé un feedback",
    time: "Il y a 2 jours",
  },
];

const StudentDashboard = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="student"
        userName="Fatima Diallo"
        userEmail="fatima@example.com"
      />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Tableau de bord</h1>
              <p className="text-sm text-muted-foreground">Bienvenue, Fatima 👋</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  3
                </span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-8 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Cours en cours"
              value={3}
              change="+1 cette semaine"
              changeType="positive"
              icon={BookOpen}
              iconColor="primary"
            />
            <StatCard
              title="Heures d'étude"
              value="24h"
              change="+5h ce mois"
              changeType="positive"
              icon={Clock}
              iconColor="gold"
            />
            <StatCard
              title="Badges obtenus"
              value={7}
              change="2 nouveaux"
              changeType="positive"
              icon={Award}
              iconColor="accent"
            />
            <StatCard
              title="Progression globale"
              value="68%"
              change="+12% ce mois"
              changeType="positive"
              icon={TrendingUp}
              iconColor="primary"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Courses - Takes 2 columns */}
            <div className="md:col-span-2 lg:col-span-2 space-y-4">
              <h2 className="font-semibold text-lg">Mes cours en cours</h2>
              <div className="space-y-4">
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
            </div>

            {/* Sidebar Content */}
            <div className="md:col-span-2 lg:col-span-1 space-y-4 md:space-y-6">
              <UpcomingSchedule items={mockSchedule} />
              <RecentActivity activities={mockActivities} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
