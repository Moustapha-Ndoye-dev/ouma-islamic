import { Users, BookOpen, Calendar, TrendingUp, Bell, Plus, Star, Clock } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { UpcomingSchedule } from "../components/UpcomingSchedule";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/shared/components/UserAvatar";

const mockStudents = [
  { id: "1", name: "Fatima Diallo", progress: 75, lastActive: "Il y a 2h", course: "Tajwid" },
  { id: "2", name: "Ahmed Ben Salem", progress: 60, lastActive: "Il y a 5h", course: "Mémorisation" },
  { id: "3", name: "Khadija Ouédraogo", progress: 90, lastActive: "En ligne", course: "Tajwid" },
  { id: "4", name: "Youssef El Amrani", progress: 45, lastActive: "Hier", course: "Lecture" },
];

const mockSchedule = [
  {
    id: "1",
    title: "Session Tajwid - Groupe A",
    time: "14:00",
    date: "Aujourd'hui",
    type: "live" as const,
  },
  {
    id: "2",
    title: "Révision individuelle - Ahmed",
    time: "16:00",
    date: "Aujourd'hui",
    type: "session" as const,
  },
  {
    id: "3",
    title: "Cours Mémorisation - Groupe B",
    time: "10:00",
    date: "Demain",
    type: "live" as const,
  },
];

const TeacherDashboard = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="teacher"
        userName="Sheikh Ahmad Al-Rashid"
        userEmail="sheikh.ahmad@academy.com"
      />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Tableau de bord Professeur</h1>
              <p className="text-sm text-muted-foreground">Gérez vos cours et étudiants</p>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Nouveau cours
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

        {/* Content */}
        <div className="p-6 lg:p-8 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Étudiants actifs"
              value={48}
              change="+5 ce mois"
              changeType="positive"
              icon={Users}
              iconColor="primary"
            />
            <StatCard
              title="Cours actifs"
              value={6}
              change="2 en cours"
              changeType="neutral"
              icon={BookOpen}
              iconColor="gold"
            />
            <StatCard
              title="Sessions cette semaine"
              value={12}
              change="3 aujourd'hui"
              changeType="neutral"
              icon={Calendar}
              iconColor="accent"
            />
            <StatCard
              title="Note moyenne"
              value="4.9"
              change="Excellent"
              changeType="positive"
              icon={Star}
              iconColor="gold"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Students List - Takes 2 columns */}
            <div className="md:col-span-2 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg">Mes étudiants</h2>
                <Button variant="ghost" size="sm" className="text-primary">
                  Voir tous
                </Button>
              </div>
              
              <div className="neu-card overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Étudiant</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Cours</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Progression</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Dernière activité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {mockStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-muted/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={student.name} size="md" />
                            <span className="font-medium text-sm">{student.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{student.course}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${student.progress}%`, background: "var(--gradient-primary)" }}
                              />
                            </div>
                            <span className="text-sm font-medium">{student.progress}%</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-sm ${student.lastActive === "En ligne" ? "text-primary font-medium" : "text-muted-foreground"}`}>
                            {student.lastActive}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                <div className="neu-card p-4 text-center">
                  <p className="text-2xl font-bold text-primary">95%</p>
                  <p className="text-sm text-muted-foreground">Taux de complétion</p>
                </div>
                <div className="neu-card p-4 text-center">
                  <p className="text-2xl font-bold text-gold">128h</p>
                  <p className="text-sm text-muted-foreground">Heures enseignées</p>
                </div>
                <div className="neu-card p-4 text-center">
                  <p className="text-2xl font-bold text-primary">234</p>
                  <p className="text-sm text-muted-foreground">Leçons données</p>
                </div>
              </div>
            </div>

            {/* Sidebar Content */}
            <div className="md:col-span-2 lg:col-span-1 space-y-4 md:space-y-6">
              <UpcomingSchedule items={mockSchedule} />
              
              {/* Pending Reviews */}
              <div className="neu-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-gold" />
                  <h3 className="font-semibold">Évaluations en attente</h3>
                </div>
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={`Student ${i}`} size="sm" />
                        <div>
                          <p className="text-sm font-medium">Récitation Sourate</p>
                          <p className="text-xs text-muted-foreground">Soumis il y a 2h</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Évaluer
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
