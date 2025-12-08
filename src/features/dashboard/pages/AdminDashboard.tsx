import { Users, GraduationCap, BookOpen, DollarSign, Bell, Settings } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/shared/components/UserAvatar";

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
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Administration</h1>
              <p className="text-sm text-muted-foreground">Vue d'ensemble</p>
            </div>
            <div className="flex items-center gap-3">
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

        <div className="p-6 lg:p-8 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Utilisateurs" value="5,234" change="+324" changeType="positive" icon={Users} iconColor="primary" />
            <StatCard title="Professeurs" value={52} change="+3" changeType="positive" icon={GraduationCap} iconColor="gold" />
            <StatCard title="Cours" value={48} changeType="neutral" icon={BookOpen} iconColor="accent" />
            <StatCard title="Revenus" value="€24,580" change="+18%" changeType="positive" icon={DollarSign} iconColor="primary" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="neu-card p-5 md:col-span-2">
              <h2 className="font-semibold mb-4">Actions rapides</h2>
              <div className="grid grid-cols-3 gap-3">
                <button className="neu-card p-4 text-center hover:shadow-lg transition-shadow">
                  <Users className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Utilisateurs</p>
                </button>
                <button className="neu-card p-4 text-center hover:shadow-lg transition-shadow">
                  <BookOpen className="w-6 h-6 text-gold mx-auto mb-2" />
                  <p className="text-sm font-medium">Cours</p>
                </button>
                <button className="neu-card p-4 text-center hover:shadow-lg transition-shadow">
                  <GraduationCap className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Professeurs</p>
                </button>
              </div>
            </div>

            <div className="neu-card p-5">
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
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
