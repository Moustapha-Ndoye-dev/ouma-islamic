import { Users, GraduationCap, BookOpen, DollarSign, Bell, Settings } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/components/UserAvatar";

const recentUsers = [
  { id: "1", name: "Aminata Koné", role: "Étudiant", date: "Il y a 2h" },
  { id: "2", name: "Omar Sy", role: "Étudiant", date: "Il y a 5h" },
  { id: "3", name: "Fatou Diop", role: "Professeur", date: "Hier" },
];

const AdminDashboard = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="admin"
        userName="Admin Principal"
        userEmail="admin@alquran-academy.com"
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Administration</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Paramètres</span>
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

        <div className="p-4 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-border pb-4">
            <StatCard title="Utilisateurs" value="5,234" icon={Users} iconColor="primary" />
            <div className="w-px h-8 bg-border hidden sm:block" />
            <StatCard title="Professeurs" value={52} icon={GraduationCap} iconColor="gold" />
            <div className="w-px h-8 bg-border hidden sm:block" />
            <StatCard title="Cours" value={48} icon={BookOpen} iconColor="accent" />
            <div className="w-px h-8 bg-border hidden sm:block" />
            <StatCard title="Revenus" value="16 120 000 FCFA" icon={DollarSign} iconColor="primary" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2">
              <h2 className="font-semibold mb-4">Actions rapides</h2>
              <div className="flex flex-wrap gap-3">
                <button className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">Utilisateurs</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <BookOpen className="w-5 h-5 text-gold" />
                  <span className="text-sm font-medium">Cours</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">Professeurs</span>
                </button>
              </div>
            </section>

            <section>
              <h3 className="font-semibold mb-4">Nouveaux inscrits</h3>
              <div className="space-y-3">
                {recentUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-3">
                    <UserAvatar name={user.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.date}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
