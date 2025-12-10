import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Users,
  BookOpen,
  Bell,
  BarChart,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const courses = [
  {
    id: "1",
    title: "Initiation à la lecture du Coran",
    category: "Lecture",
    students: 234,
    modules: 6,
    lessons: 24,
    status: "published",
    rating: 4.9,
    lastUpdated: "Il y a 2 jours",
  },
  {
    id: "2",
    title: "Tajwid Avancé",
    category: "Tajwid",
    students: 156,
    modules: 8,
    lessons: 32,
    status: "published",
    rating: 4.8,
    lastUpdated: "Il y a 1 semaine",
  },
  {
    id: "3",
    title: "Les sciences du Coran",
    category: "Sciences",
    students: 89,
    modules: 5,
    lessons: 20,
    status: "draft",
    rating: 0,
    lastUpdated: "Il y a 3 jours",
  },
  {
    id: "4",
    title: "Mémorisation Juz Tabarak",
    category: "Mémorisation",
    students: 0,
    modules: 4,
    lessons: 16,
    status: "draft",
    rating: 0,
    lastUpdated: "Aujourd'hui",
  },
];

const TeacherCourses = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<typeof courses[0] | null>(null);

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (course: typeof courses[0]) => {
    setSelectedCourse(course);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    console.log("Deleting course:", selectedCourse?.id);
    setDeleteDialogOpen(false);
    setSelectedCourse(null);
  };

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
              <h1 className="text-lg font-bold">Mes Cours</h1>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/teacher/courses/new">
                <Button size="sm" className="gap-2 neu-button">
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Nouveau cours</span>
                </Button>
              </Link>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                  2
                </span>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{courses.length}</p>
                  <p className="text-xs text-muted-foreground">Total cours</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {courses.filter((c) => c.status === "published").length}
                  </p>
                  <p className="text-xs text-muted-foreground">Publiés</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {courses.reduce((acc, c) => acc + c.students, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Étudiants</p>
                </div>
              </div>
            </div>
            <div className="neu-card p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <BarChart className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {courses.reduce((acc, c) => acc + c.lessons, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Leçons</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un cours..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Courses Table */}
          <div className="neu-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cours</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-center">Modules</TableHead>
                  <TableHead className="text-center">Leçons</TableHead>
                  <TableHead className="text-center">Étudiants</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Mis à jour</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell>
                      <div className="font-medium">{course.title}</div>
                      {course.rating > 0 && (
                        <div className="text-xs text-muted-foreground">
                          ⭐ {course.rating}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{course.category}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{course.modules}</TableCell>
                    <TableCell className="text-center">{course.lessons}</TableCell>
                    <TableCell className="text-center">{course.students}</TableCell>
                    <TableCell>
                      <Badge
                        variant={course.status === "published" ? "default" : "secondary"}
                        className={course.status === "published" ? "bg-green-500" : ""}
                      >
                        {course.status === "published" ? "Publié" : "Brouillon"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {course.lastUpdated}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/course/${course.id}`} className="flex items-center">
                              <Eye className="w-4 h-4 mr-2" />
                              Voir
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/teacher/courses/${course.id}/edit`} className="flex items-center">
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleDelete(course)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredCourses.length === 0 && (
              <div className="p-8 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">Aucun cours trouvé</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery
                    ? "Essayez une autre recherche"
                    : "Créez votre premier cours pour commencer"}
                </p>
                {!searchQuery && (
                  <Link to="/teacher/courses/new">
                    <Button>Créer un cours</Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer le cours</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer "{selectedCourse?.title}"? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TeacherCourses;

