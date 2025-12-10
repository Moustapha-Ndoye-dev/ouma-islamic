import { useState } from "react";
import { BookOpen, Clock, Award, TrendingUp, Bell, Calendar, CheckCircle2, Target, Flame } from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const weeklyActivity = [
  { day: "Lun", hours: 2, lessons: 3 },
  { day: "Mar", hours: 1.5, lessons: 2 },
  { day: "Mer", hours: 0, lessons: 0 },
  { day: "Jeu", hours: 2.5, lessons: 4 },
  { day: "Ven", hours: 3, lessons: 5 },
  { day: "Sam", hours: 1, lessons: 2 },
  { day: "Dim", hours: 0.5, lessons: 1 },
];

const achievements = [
  { id: "1", title: "Première leçon", description: "Complétez votre première leçon", icon: "🎯", unlocked: true, date: "10 Oct 2024" },
  { id: "2", title: "Semaine parfaite", description: "Étudiez 7 jours consécutifs", icon: "🔥", unlocked: true, date: "25 Nov 2024" },
  { id: "3", title: "10 leçons", description: "Complétez 10 leçons", icon: "📚", unlocked: true, date: "1 Nov 2024" },
  { id: "4", title: "Premier cours", description: "Terminez un cours complet", icon: "🏆", unlocked: true, date: "15 Nov 2024" },
  { id: "5", title: "50 leçons", description: "Complétez 50 leçons", icon: "⭐", unlocked: false, progress: 38, total: 50 },
  { id: "6", title: "Maître du Tajwid", description: "Terminez 3 cours de Tajwid", icon: "👑", unlocked: false, progress: 1, total: 3 },
];

const courseProgress = [
  { id: "1", title: "Initiation à la lecture du Coran", progress: 75, lessonsCompleted: 18, totalLessons: 24, timeSpent: "12h 30min" },
  { id: "2", title: "Mémorisation du Juz Amma", progress: 45, lessonsCompleted: 17, totalLessons: 37, timeSpent: "8h 15min" },
  { id: "3", title: "Tajwid Intermédiaire", progress: 20, lessonsCompleted: 3, totalLessons: 15, timeSpent: "2h 45min" },
];

const recentActivity = [
  { id: "1", type: "lesson", title: "Les règles du Noon Sakinah", course: "Initiation à la lecture", date: "Aujourd'hui, 14:30" },
  { id: "2", type: "achievement", title: "Badge 'Semaine parfaite' débloqué", date: "Hier, 18:00" },
  { id: "3", type: "lesson", title: "Sourate Al-Fatiha - Révision", course: "Mémorisation Juz Amma", date: "Hier, 10:15" },
  { id: "4", type: "lesson", title: "Introduction au Meem Sakinah", course: "Tajwid Intermédiaire", date: "Il y a 2 jours" },
];

const StudentProgress = () => {
  const [timeRange, setTimeRange] = useState("week");
  const maxHours = Math.max(...weeklyActivity.map((d) => d.hours));
  const currentStreak = 7;
  const totalHoursThisWeek = weeklyActivity.reduce((acc, d) => acc + d.hours, 0);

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
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Ma Progression</h1>
            </div>
            <div className="flex items-center gap-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Cette semaine</SelectItem>
                  <SelectItem value="month">Ce mois</SelectItem>
                  <SelectItem value="year">Cette année</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                    <Flame className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{currentStreak}</p>
                    <p className="text-xs text-muted-foreground">Jours consécutifs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalHoursThisWeek}h</p>
                    <p className="text-xs text-muted-foreground">Cette semaine</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">38</p>
                    <p className="text-xs text-muted-foreground">Leçons terminées</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                    <Award className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">4</p>
                    <p className="text-xs text-muted-foreground">Badges obtenus</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Weekly Activity Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Activité hebdomadaire
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between gap-2 h-48">
                  {weeklyActivity.map((day) => (
                    <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex flex-col items-center justify-end h-36">
                        <div
                          className="w-full max-w-[40px] rounded-t-lg transition-all"
                          style={{
                            height: `${day.hours > 0 ? (day.hours / maxHours) * 100 : 5}%`,
                            background: day.hours > 0 ? "var(--gradient-primary)" : "hsl(var(--muted))",
                          }}
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-medium">{day.day}</p>
                        <p className="text-xs text-muted-foreground">{day.hours}h</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Activité récente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === "achievement" ? "bg-yellow-500/10" : "bg-primary/10"
                      }`}>
                        {activity.type === "achievement" ? (
                          <Award className="w-4 h-4 text-yellow-500" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{activity.title}</p>
                        {activity.course && (
                          <p className="text-xs text-muted-foreground truncate">{activity.course}</p>
                        )}
                        <p className="text-xs text-muted-foreground">{activity.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Course Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Progression par cours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {courseProgress.map((course) => (
                  <div key={course.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{course.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {course.lessonsCompleted} / {course.totalLessons} leçons • {course.timeSpent}
                        </p>
                      </div>
                      <span className="text-lg font-bold text-primary">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Badges & Réalisations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      achievement.unlocked
                        ? "bg-gradient-to-b from-yellow-500/5 to-transparent border-yellow-500/20"
                        : "bg-muted/30 border-border opacity-60"
                    }`}
                  >
                    <div className="text-3xl mb-2">{achievement.icon}</div>
                    <h4 className="font-medium text-sm mb-1">{achievement.title}</h4>
                    {achievement.unlocked ? (
                      <p className="text-xs text-muted-foreground">{achievement.date}</p>
                    ) : (
                      <div className="mt-2">
                        <Progress
                          value={(achievement.progress! / achievement.total!) * 100}
                          className="h-1"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {achievement.progress}/{achievement.total}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default StudentProgress;

