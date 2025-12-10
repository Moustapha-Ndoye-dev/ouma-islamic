import { Link } from "react-router-dom";
import { BookOpen, Clock, Play, CheckCircle2, BarChart, Bell, Search } from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const enrolledCourses = [
  {
    id: "1",
    title: "Initiation à la lecture du Coran",
    instructor: "Sheikh Ahmad",
    thumbnail: "/placeholder.svg",
    progress: 75,
    lessonsCompleted: 18,
    totalLessons: 24,
    nextLesson: "Les règles du Noon Sakinah",
    lastAccessed: "Il y a 2 heures",
    category: "Lecture",
  },
  {
    id: "2",
    title: "Mémorisation du Juz Amma",
    instructor: "Ustadha Khadija",
    thumbnail: "/placeholder.svg",
    progress: 45,
    lessonsCompleted: 17,
    totalLessons: 37,
    nextLesson: "Sourate Al-Qadr",
    lastAccessed: "Hier",
    category: "Mémorisation",
  },
  {
    id: "3",
    title: "Tajwid Intermédiaire",
    instructor: "Sheikh Omar",
    thumbnail: "/placeholder.svg",
    progress: 20,
    lessonsCompleted: 3,
    totalLessons: 15,
    nextLesson: "Al-Madd Al-Asli",
    lastAccessed: "Il y a 3 jours",
    category: "Tajwid",
  },
];

const completedCourses = [
  {
    id: "4",
    title: "Les bases de la lecture arabe",
    instructor: "Sheikh Ahmad",
    thumbnail: "/placeholder.svg",
    progress: 100,
    lessonsCompleted: 12,
    totalLessons: 12,
    completedDate: "15 Nov 2024",
    category: "Lecture",
    certificate: true,
  },
];

const MyCourses = () => {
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
              <h1 className="text-lg font-bold">Mes Cours</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  className="pl-9 w-64 h-9"
                />
              </div>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  3
                </span>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{enrolledCourses.length}</p>
                  <p className="text-xs text-muted-foreground">Cours en cours</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedCourses.length}</p>
                  <p className="text-xs text-muted-foreground">Cours terminés</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">24h</p>
                  <p className="text-xs text-muted-foreground">Temps d'étude</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <BarChart className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">68%</p>
                  <p className="text-xs text-muted-foreground">Progression moy.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="in-progress" className="space-y-6">
            <TabsList>
              <TabsTrigger value="in-progress" className="gap-2">
                <Play className="w-4 h-4" />
                En cours ({enrolledCourses.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Terminés ({completedCourses.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="in-progress">
              <div className="grid gap-4">
                {enrolledCourses.map((course) => (
                  <div key={course.id} className="neu-card p-4 md:p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Thumbnail */}
                      <div className="w-full md:w-48 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <Badge variant="outline" className="mb-2">
                              {course.category}
                            </Badge>
                            <h3 className="font-serif font-bold text-lg">{course.title}</h3>
                            <p className="text-sm text-muted-foreground">Par {course.instructor}</p>
                          </div>
                        </div>

                        {/* Progress */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-muted-foreground">
                              {course.lessonsCompleted} / {course.totalLessons} leçons
                            </span>
                            <span className="font-medium text-primary">{course.progress}%</span>
                          </div>
                          <Progress value={course.progress} className="h-2" />
                        </div>

                        {/* Next Lesson */}
                        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Prochaine leçon</p>
                          <p className="text-sm font-medium">{course.nextLesson}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between mt-4">
                          <p className="text-xs text-muted-foreground">
                            Dernière visite: {course.lastAccessed}
                          </p>
                          <Link to={`/course/${course.id}`}>
                            <Button size="sm" className="gap-2 neu-button">
                              <Play className="w-4 h-4" />
                              Continuer
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Browse More */}
              <div className="mt-8 text-center p-8 border-2 border-dashed border-border rounded-xl">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif font-bold text-lg mb-2">Découvrez plus de cours</h3>
                <p className="text-muted-foreground mb-4">
                  Explorez notre catalogue pour enrichir vos connaissances.
                </p>
                <Link to="/courses">
                  <Button variant="outline">Parcourir les cours</Button>
                </Link>
              </div>
            </TabsContent>

            <TabsContent value="completed">
              <div className="grid gap-4">
                {completedCourses.map((course) => (
                  <div key={course.id} className="neu-card p-4 md:p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Thumbnail */}
                      <div className="relative w-full md:w-48 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 className="w-12 h-12 text-green-500" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <Badge variant="outline" className="mb-2">
                              {course.category}
                            </Badge>
                            <h3 className="font-serif font-bold text-lg">{course.title}</h3>
                            <p className="text-sm text-muted-foreground">Par {course.instructor}</p>
                          </div>
                          <Badge className="bg-green-500">Terminé</Badge>
                        </div>

                        <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                          <span>{course.totalLessons} leçons complétées</span>
                          <span>•</span>
                          <span>Terminé le {course.completedDate}</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3 mt-4">
                          <Link to={`/course/${course.id}`}>
                            <Button variant="outline" size="sm">
                              Revoir le cours
                            </Button>
                          </Link>
                          {course.certificate && (
                            <Button size="sm" className="gap-2">
                              <CheckCircle2 className="w-4 h-4" />
                              Télécharger le certificat
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {completedCourses.length === 0 && (
                <div className="text-center py-16">
                  <CheckCircle2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-serif font-bold text-lg mb-2">Aucun cours terminé</h3>
                  <p className="text-muted-foreground">
                    Continuez vos cours en cours pour les voir apparaître ici.
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default MyCourses;

