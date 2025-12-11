import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Bell,
  Download,
  BookOpen,
  Users,
  CheckCircle2,
  Clock,
  Star,
  Filter,
  BarChart,
} from "lucide-react";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

interface Course {
  id: string;
  title: string;
  instructor: string;
  instructorEmail: string;
  category: string;
  level: string;
  students: number;
  lessons: number;
  rating: number;
  status: "published" | "draft" | "pending";
  isFeatured: boolean;
  createdAt: string;
  revenue: string;
}

const courses: Course[] = [
  {
    id: "1",
    title: "Initiation à la lecture du Coran",
    instructor: "Sheikh Ahmad",
    instructorEmail: "sheikh.ahmad@academy.com",
    category: "Lecture",
    level: "Débutant",
    students: 1234,
    lessons: 24,
    rating: 4.9,
    status: "published",
    isFeatured: true,
    createdAt: "15 Sep 2024",
    revenue: "8 165 000 FCFA",
  },
  {
    id: "2",
    title: "Mémorisation du Juz Amma",
    instructor: "Ustadha Khadija",
    instructorEmail: "khadija@academy.com",
    category: "Mémorisation",
    level: "Débutant",
    students: 892,
    lessons: 37,
    rating: 4.8,
    status: "published",
    isFeatured: true,
    createdAt: "1 Oct 2024",
    revenue: "5 850 000 FCFA",
  },
  {
    id: "3",
    title: "Tajwid Avancé",
    instructor: "Sheikh Ahmad",
    instructorEmail: "sheikh.ahmad@academy.com",
    category: "Tajwid",
    level: "Avancé",
    students: 567,
    lessons: 32,
    rating: 4.9,
    status: "published",
    isFeatured: false,
    createdAt: "20 Oct 2024",
    revenue: "4 090 000 FCFA",
  },
  {
    id: "4",
    title: "Les sciences du Coran",
    instructor: "Dr. Fatima",
    instructorEmail: "fatima@academy.com",
    category: "Sciences",
    level: "Intermédiaire",
    students: 0,
    lessons: 20,
    rating: 0,
    status: "pending",
    isFeatured: false,
    createdAt: "5 Nov 2024",
    revenue: "0 FCFA",
  },
  {
    id: "5",
    title: "Tafsir Sourate Al-Baqara",
    instructor: "Sheikh Omar",
    instructorEmail: "omar@academy.com",
    category: "Tafsir",
    level: "Avancé",
    students: 345,
    lessons: 40,
    rating: 4.7,
    status: "published",
    isFeatured: false,
    createdAt: "10 Sep 2024",
    revenue: "2 990 000 FCFA",
  },
];

const CourseManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || course.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || course.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status: Course["status"]) => {
    const config = {
      published: { label: "Publié", className: "bg-green-500" },
      draft: { label: "Brouillon", className: "bg-yellow-500" },
      pending: { label: "En attente", className: "bg-blue-500" },
    };
    return <Badge className={config[status].className}>{config[status].label}</Badge>;
  };

  const handleDeleteCourse = () => {
    console.log("Deleting course:", selectedCourse?.id);
    setDeleteDialogOpen(false);
    setSelectedCourse(null);
  };

  const handleToggleFeatured = (courseId: string, featured: boolean) => {
    console.log("Toggle featured:", courseId, featured);
  };

  const stats = {
    total: courses.length,
    published: courses.filter((c) => c.status === "published").length,
    totalStudents: courses.reduce((acc, c) => acc + c.students, 0),
    totalRevenue: "21 095 000 FCFA",
  };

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
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Gestion des Cours</h1>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/admin/courses/new">
                <Button size="sm" className="gap-2 neu-button">
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Nouveau</span>
                </Button>
              </Link>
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
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">Total cours</p>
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
                    <p className="text-2xl font-bold">{stats.published}</p>
                    <p className="text-xs text-muted-foreground">Publiés</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.totalStudents.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Inscriptions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                    <BarChart className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.totalRevenue}</p>
                    <p className="text-xs text-muted-foreground">Revenus</p>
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
                placeholder="Rechercher un cours ou professeur..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                <SelectItem value="Lecture">Lecture</SelectItem>
                <SelectItem value="Mémorisation">Mémorisation</SelectItem>
                <SelectItem value="Tajwid">Tajwid</SelectItem>
                <SelectItem value="Tafsir">Tafsir</SelectItem>
                <SelectItem value="Sciences">Sciences</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="published">Publiés</SelectItem>
                <SelectItem value="draft">Brouillons</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Download className="w-4 h-4" />
            </Button>
          </div>

          {/* Courses Table */}
          <div className="neu-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cours</TableHead>
                  <TableHead>Professeur</TableHead>
                  <TableHead className="text-center">Étudiants</TableHead>
                  <TableHead className="text-center">Note</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-center">Mis en avant</TableHead>
                  <TableHead className="hidden lg:table-cell">Revenus</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{course.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {course.category}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {course.level}
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <UserAvatar name={course.instructor} size="sm" />
                        <div>
                          <p className="text-sm font-medium">{course.instructor}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        {course.students.toLocaleString()}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {course.rating > 0 ? (
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          {course.rating}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(course.status)}</TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={course.isFeatured}
                        onCheckedChange={(checked) => handleToggleFeatured(course.id, checked)}
                      />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell font-medium">
                      {course.revenue}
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
                            <Link to={`/admin/courses/${course.id}/edit`} className="flex items-center">
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </Link>
                          </DropdownMenuItem>
                          {course.status === "pending" && (
                            <DropdownMenuItem className="text-green-600">
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Approuver
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setSelectedCourse(course);
                              setDeleteDialogOpen(true);
                            }}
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
                <p className="text-sm text-muted-foreground">
                  Essayez de modifier vos filtres.
                </p>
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
              Êtes-vous sûr de vouloir supprimer "{selectedCourse?.title}"? 
              Cette action supprimera également tous les modules, leçons et inscriptions associés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteCourse}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CourseManagement;

