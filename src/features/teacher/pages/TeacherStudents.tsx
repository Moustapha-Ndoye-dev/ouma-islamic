import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  Bell,
  MoreVertical,
  Mail,
  Eye,
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  Clock,
  BookOpen,
} from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UserAvatar } from "@/components/shared/components/UserAvatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const students = [
  {
    id: "1",
    name: "Fatima Diallo",
    email: "fatima@example.com",
    avatar: null,
    enrolledCourses: 2,
    overallProgress: 75,
    lastActive: "Il y a 2 heures",
    joinedDate: "Oct 2024",
    courses: [
      { name: "Initiation à la lecture", progress: 75 },
      { name: "Tajwid Avancé", progress: 40 },
    ],
    trend: "up",
  },
  {
    id: "2",
    name: "Ahmed Ben Salem",
    email: "ahmed@example.com",
    avatar: null,
    enrolledCourses: 1,
    overallProgress: 60,
    lastActive: "Hier",
    joinedDate: "Sep 2024",
    courses: [{ name: "Initiation à la lecture", progress: 60 }],
    trend: "up",
  },
  {
    id: "3",
    name: "Khadija Ouédraogo",
    email: "khadija@example.com",
    avatar: null,
    enrolledCourses: 3,
    overallProgress: 90,
    lastActive: "Aujourd'hui",
    joinedDate: "Août 2024",
    courses: [
      { name: "Initiation à la lecture", progress: 100 },
      { name: "Tajwid Avancé", progress: 85 },
      { name: "Sciences du Coran", progress: 45 },
    ],
    trend: "up",
  },
  {
    id: "4",
    name: "Omar Sy",
    email: "omar@example.com",
    avatar: null,
    enrolledCourses: 1,
    overallProgress: 25,
    lastActive: "Il y a 5 jours",
    joinedDate: "Nov 2024",
    courses: [{ name: "Tajwid Avancé", progress: 25 }],
    trend: "down",
  },
  {
    id: "5",
    name: "Aminata Koné",
    email: "aminata@example.com",
    avatar: null,
    enrolledCourses: 2,
    overallProgress: 55,
    lastActive: "Il y a 1 jour",
    joinedDate: "Oct 2024",
    courses: [
      { name: "Initiation à la lecture", progress: 65 },
      { name: "Sciences du Coran", progress: 30 },
    ],
    trend: "stable",
  },
];

const TeacherStudents = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  const filteredStudents = students
    .filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCourse =
        courseFilter === "all" ||
        student.courses.some((c) => c.name.toLowerCase().includes(courseFilter.toLowerCase()));
      return matchesSearch && matchesCourse;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "progress":
          return b.overallProgress - a.overallProgress;
        case "recent":
          return 0; // Would sort by lastActive date
        default:
          return 0;
      }
    });

  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.lastActive.includes("Aujourd'hui") || s.lastActive.includes("heure")).length;
  const avgProgress = Math.round(students.reduce((acc, s) => acc + s.overallProgress, 0) / students.length);

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role="teacher"
        userName="Sheikh Ahmad"
        userEmail="sheikh.ahmad@academy.com"
      />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Mes Étudiants</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalStudents}</p>
                    <p className="text-xs text-muted-foreground">Total étudiants</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeStudents}</p>
                    <p className="text-xs text-muted-foreground">Actifs aujourd'hui</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{avgProgress}%</p>
                    <p className="text-xs text-muted-foreground">Progression moy.</p>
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
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-xs text-muted-foreground">Cours terminés</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un étudiant..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={courseFilter} onValueChange={setCourseFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filtrer par cours" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les cours</SelectItem>
                <SelectItem value="initiation">Initiation à la lecture</SelectItem>
                <SelectItem value="tajwid">Tajwid Avancé</SelectItem>
                <SelectItem value="sciences">Sciences du Coran</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nom</SelectItem>
                <SelectItem value="progress">Progression</SelectItem>
                <SelectItem value="recent">Activité récente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Students List */}
          <div className="space-y-4">
            {filteredStudents.map((student) => (
              <Card key={student.id}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Student Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <UserAvatar name={student.name} size="lg" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{student.name}</h3>
                          {student.trend === "up" && (
                            <TrendingUp className="w-4 h-4 text-green-500" />
                          )}
                          {student.trend === "down" && (
                            <TrendingDown className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{student.email}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {student.lastActive}
                          </span>
                          <span>Inscrit depuis {student.joinedDate}</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Progression globale</span>
                        <span className="text-sm font-bold text-primary">
                          {student.overallProgress}%
                        </span>
                      </div>
                      <Progress value={student.overallProgress} className="h-2 mb-3" />
                      <div className="space-y-1">
                        {student.courses.map((course, index) => (
                          <div key={index} className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground truncate flex-1">
                              {course.name}
                            </span>
                            <span className="font-medium ml-2">{course.progress}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-start gap-2">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Mail className="w-4 h-4" />
                        <span className="hidden sm:inline">Message</span>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="w-4 h-4 mr-2" />
                            Voir le profil
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Voir la progression
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-16">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-serif font-bold text-lg mb-2">Aucun étudiant trouvé</h3>
              <p className="text-muted-foreground">
                Essayez de modifier vos filtres ou votre recherche.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TeacherStudents;

