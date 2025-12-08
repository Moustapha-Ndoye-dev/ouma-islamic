import { Users, GraduationCap, BookOpen, DollarSign, Bell, TrendingUp, TrendingDown, Activity, Settings } from "lucide-react";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { StatCard } from "../components/StatCard";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/shared/components/UserAvatar";

const recentUsers = [
  { id: "1", name: "Aminata Koné", email: "aminata@email.com", role: "Étudiant", date: "Il y a 2h" },
  { id: "2", name: "Omar Sy", email: "omar@email.com", role: "Étudiant", date: "Il y a 5h" },
  { id: "3", name: "Fatou Diop", email: "fatou@email.com", role: "Professeur", date: "Hier" },
];

const platformStats = [
  { label: "Taux de rétention", value: "87%", trend: "+5%", isPositive: true },
  { label: "Sessions actives", value: "342", trend: "+12%", isPositive: true },
  { label: "Taux de conversion", value: "23%", trend: "-2%", isPositive: false },
  { label: "Support tickets", value: "8", trend: "-15%", isPositive: true },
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
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-16">
            <div>
              <h1 className="text-xl font-bold">Administration</h1>
              <p className="text-sm text-muted-foreground">Vue d'ensemble de la plateforme</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="w-4 h-4" />
                Paramètres
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  12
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
              title="Total utilisateurs"
              value="5,234"
              change="+324 ce mois"
              changeType="positive"
              icon={Users}
              iconColor="primary"
            />
            <StatCard
              title="Professeurs actifs"
              value={52}
              change="+3 ce mois"
              changeType="positive"
              icon={GraduationCap}
              iconColor="gold"
            />
            <StatCard
              title="Cours disponibles"
              value={48}
              change="5 en révision"
              changeType="neutral"
              icon={BookOpen}
              iconColor="accent"
            />
            <StatCard
              title="Revenus mensuels"
              value="€24,580"
              change="+18% vs mois dernier"
              changeType="positive"
              icon={DollarSign}
              iconColor="primary"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Charts & Stats - Takes 2 columns */}
            <div className="md:col-span-2 lg:col-span-2 space-y-4 md:space-y-6">
              {/* Platform Performance */}
              <div className="neu-card p-5">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    Performance Plateforme
                  </h2>
                  <select className="text-sm bg-transparent border border-border rounded-lg px-3 py-1.5">
                    <option>7 derniers jours</option>
                    <option>30 derniers jours</option>
                    <option>90 derniers jours</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                  {platformStats.map((stat) => (
                    <div key={stat.label} className="p-4 rounded-xl bg-background/50 border border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <div className={`flex items-center gap-1 mt-1 text-sm ${stat.isPositive ? "text-primary" : "text-destructive"}`}>
                        {stat.isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{stat.trend}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue Chart Placeholder */}
              <div className="neu-card p-5">
                <h2 className="font-semibold text-lg mb-4">Revenus et inscriptions</h2>
                <div className="h-64 rounded-xl neu-inset flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Graphique des revenus</p>
                    <p className="text-sm">(Intégration Charts à venir)</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                <button className="neu-card p-4 text-left hover:shadow-lg transition-shadow group">
                  <Users className="w-8 h-8 text-primary mb-2 group-hover:scale-110 transition-transform" />
                  <p className="font-semibold">Gérer utilisateurs</p>
                  <p className="text-sm text-muted-foreground">Voir tous les comptes</p>
                </button>
                <button className="neu-card p-4 text-left hover:shadow-lg transition-shadow group">
                  <BookOpen className="w-8 h-8 text-gold mb-2 group-hover:scale-110 transition-transform" />
                  <p className="font-semibold">Modérer cours</p>
                  <p className="text-sm text-muted-foreground">5 en attente</p>
                </button>
                <button className="neu-card p-4 text-left hover:shadow-lg transition-shadow group">
                  <GraduationCap className="w-8 h-8 text-primary mb-2 group-hover:scale-110 transition-transform" />
                  <p className="font-semibold">Candidatures</p>
                  <p className="text-sm text-muted-foreground">3 professeurs</p>
                </button>
              </div>
            </div>

            {/* Sidebar Content */}
            <div className="md:col-span-2 lg:col-span-1 space-y-4 md:space-y-6">
              {/* Recent Users */}
              <div className="neu-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Nouveaux inscrits
                  </h3>
                  <Button variant="ghost" size="sm" className="text-primary">
                    Voir tous
                  </Button>
                </div>

                <div className="space-y-3">
                  {recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center gap-3 p-3 rounded-lg bg-background/50 border border-border/50">
                      <UserAvatar name={user.name} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
                          {user.role}
                        </span>
                        <p className="text-xs text-muted-foreground mt-1">{user.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Status */}
              <div className="neu-card p-5">
                <h3 className="font-semibold mb-4">État du système</h3>
                <div className="space-y-3">
                  {[
                    { name: "API Principale", status: "Opérationnel", color: "bg-primary" },
                    { name: "Base de données", status: "Opérationnel", color: "bg-primary" },
                    { name: "Streaming vidéo", status: "Opérationnel", color: "bg-primary" },
                    { name: "Paiements", status: "Opérationnel", color: "bg-primary" },
                  ].map((service) => (
                    <div key={service.name} className="flex items-center justify-between py-2">
                      <span className="text-sm">{service.name}</span>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${service.color}`} />
                        <span className="text-sm text-muted-foreground">{service.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Storage */}
              <div className="neu-card p-5">
                <h3 className="font-semibold mb-4">Stockage utilisé</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">45.2 GB / 100 GB</span>
                    <span className="font-medium">45%</span>
                  </div>
                  <div className="h-3 rounded-full neu-inset overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: "45%", background: "var(--gradient-primary)" }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
