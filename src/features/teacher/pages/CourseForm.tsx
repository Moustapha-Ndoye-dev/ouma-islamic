import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Save,
  Eye,
  Upload,
  Plus,
  GripVertical,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  Video,
  FileText,
  Headphones,
  Image,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { courseService, type CreateCourseData, type UpdateCourseData } from "@/services/api.course.service";
import { categoryService, type Category } from "@/services/api.category.service";
import { useToast } from "@/hooks/use-toast";

interface Lesson {
  id: string;
  title: string;
  duration: string;
  type: "video" | "text";
}

interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const [activeTab, setActiveTab] = useState("details");
  const [modules, setModules] = useState<Module[]>([]);

  // Load categories
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryService.getCategories(true),
  });
  const categories: Category[] = categoriesResponse?.data || [];

  // Load course if editing
  const { data: courseResponse, isLoading: isLoadingCourse } = useQuery({
    queryKey: ["course", id],
    queryFn: () => courseService.getCourse(Number(id!)),
    enabled: isEditing && !!id,
  });

  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    category_id: "",
    level: "" as "Débutant" | "Intermédiaire" | "Avancé" | "",
    duration: "",
    price: "",
    featured: false,
    is_published: false,
    thumbnail: null as File | null,
  });

  // Initialize form data when course is loaded
  useEffect(() => {
    if (courseResponse?.data && isEditing) {
      const course = courseResponse.data;
      setCourseData({
        title: course.title,
        description: course.description,
        category_id: String(course.category_id),
        level: course.level,
        duration: course.duration || "",
        price: course.price ? String(course.price) : "",
        featured: course.featured,
        is_published: course.is_published,
        thumbnail: null,
      });
    }
  }, [courseResponse, isEditing]);

  const [newModuleOpen, setNewModuleOpen] = useState(false);
  const [newModule, setNewModule] = useState({ title: "", description: "" });

  const [newLessonOpen, setNewLessonOpen] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [newLesson, setNewLesson] = useState({
    title: "",
    description: "",
    type: "video" as "video" | "text",
    duration: "",
  });

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data: CreateCourseData | UpdateCourseData) => {
      if (isEditing && id) {
        return courseService.updateCourse(Number(id), data as UpdateCourseData);
      } else {
        return courseService.createCourse(data as CreateCourseData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast({
        title: "Succès",
        description: isEditing ? "Cours mis à jour avec succès." : "Cours créé avec succès.",
      });
      navigate("/teacher/courses");
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de l'enregistrement.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!courseData.title || !courseData.description || !courseData.category_id || !courseData.level) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }

    const payload: CreateCourseData | UpdateCourseData = {
      title: courseData.title,
      description: courseData.description,
      category_id: Number(courseData.category_id),
      level: courseData.level as "Débutant" | "Intermédiaire" | "Avancé",
      duration: courseData.duration || null,
      price: courseData.price ? Number(courseData.price) : null,
      featured: courseData.featured,
      ...(isEditing && { is_published: courseData.is_published }),
    };

    saveMutation.mutate(payload);
  };

  const handleAddModule = () => {
    if (!newModule.title) return;
    setModules([
      ...modules,
      {
        id: String(Date.now()),
        title: newModule.title,
        description: newModule.description,
        lessons: [],
      },
    ]);
    setNewModule({ title: "", description: "" });
    setNewModuleOpen(false);
  };

  const handleAddLesson = () => {
    if (!newLesson.title || !selectedModuleId) return;
    setModules(
      modules.map((module) =>
        module.id === selectedModuleId
          ? {
              ...module,
              lessons: [
                ...module.lessons,
                {
                  id: String(Date.now()),
                  title: newLesson.title,
                  duration: newLesson.duration || "0 min",
                  type: newLesson.type,
                },
              ],
            }
          : module
      )
    );
    setNewLesson({ title: "", description: "", type: "video", duration: "" });
    setNewLessonOpen(false);
    setSelectedModuleId("");
  };

  const handleDeleteModule = (moduleId: string) => {
    setModules(modules.filter((m) => m.id !== moduleId));
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string) => {
    setModules(
      modules.map((module) =>
        module.id === moduleId
          ? { ...module, lessons: module.lessons.filter((l) => l.id !== lessonId) }
          : module
      )
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/teacher/courses"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold">
                {isEditing ? "Modifier le cours" : "Nouveau cours"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">Aperçu</span>
            </Button>
            <Button
              size="sm"
              className="gap-2 neu-button"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {isLoading ? "Enregistrement..." : "Enregistrer"}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="details">Détails</TabsTrigger>
            <TabsTrigger value="content">Contenu</TabsTrigger>
            <TabsTrigger value="settings">Paramètres</TabsTrigger>
          </TabsList>

          {/* Details Tab */}
          <TabsContent value="details">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Informations générales</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Titre du cours *</Label>
                      <Input
                        id="title"
                        placeholder="Ex: Initiation à la lecture du Coran"
                        value={courseData.title}
                        onChange={(e) =>
                          setCourseData({ ...courseData, title: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        placeholder="Décrivez votre cours en détail..."
                        rows={5}
                        value={courseData.description}
                        onChange={(e) =>
                          setCourseData({ ...courseData, description: e.target.value })
                        }
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">Catégorie *</Label>
                        <Select
                          value={courseData.category_id}
                          onValueChange={(value) =>
                            setCourseData({ ...courseData, category_id: value })
                          }
                          disabled={isLoadingCourse}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner une catégorie" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={String(category.id)}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="level">Niveau *</Label>
                        <Select
                          value={courseData.level}
                          onValueChange={(value) =>
                            setCourseData({ ...courseData, level: value as "Débutant" | "Intermédiaire" | "Avancé" })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un niveau" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Débutant">Débutant</SelectItem>
                            <SelectItem value="Intermédiaire">Intermédiaire</SelectItem>
                            <SelectItem value="Avancé">Avancé</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration">Durée estimée</Label>
                      <Input
                        id="duration"
                        placeholder="Ex: 12 semaines"
                        value={courseData.duration}
                        onChange={(e) =>
                          setCourseData({ ...courseData, duration: e.target.value })
                        }
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Image de couverture</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
                      <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Glissez une image ou cliquez pour sélectionner
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG jusqu'à 5MB
                      </p>
                      <input type="file" className="hidden" accept="image/*" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Tarification</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="free">Cours gratuit</Label>
                      <Switch
                        id="free"
                        checked={courseData.isFree}
                        onCheckedChange={(checked) =>
                          setCourseData({ ...courseData, isFree: checked })
                        }
                      />
                    </div>
                    {!courseData.isFree && (
                      <div className="space-y-2">
                        <Label htmlFor="price">Prix (FCFA)</Label>
                        <Input
                          id="price"
                          type="number"
                          placeholder="0"
                          value={courseData.price}
                          onChange={(e) =>
                            setCourseData({ ...courseData, price: e.target.value })
                          }
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Modules et Leçons</CardTitle>
                <Dialog open={newModuleOpen} onOpenChange={setNewModuleOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Ajouter un module
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nouveau module</DialogTitle>
                      <DialogDescription>
                        Ajoutez un nouveau module à votre cours.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="moduleTitle">Titre du module *</Label>
                        <Input
                          id="moduleTitle"
                          placeholder="Ex: Introduction au Tajwid"
                          value={newModule.title}
                          onChange={(e) =>
                            setNewModule({ ...newModule, title: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="moduleDescription">Description</Label>
                        <Textarea
                          id="moduleDescription"
                          placeholder="Description du module..."
                          value={newModule.description}
                          onChange={(e) =>
                            setNewModule({ ...newModule, description: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setNewModuleOpen(false)}>
                        Annuler
                      </Button>
                      <Button onClick={handleAddModule}>Ajouter</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {modules.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium mb-2">Aucun module</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Commencez par ajouter un module à votre cours.
                    </p>
                  </div>
                ) : (
                  <Accordion type="multiple" className="space-y-4">
                    {modules.map((module, moduleIndex) => (
                      <AccordionItem
                        key={module.id}
                        value={module.id}
                        className="border rounded-lg px-4"
                      >
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3 flex-1">
                            <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                            <div className="text-left">
                              <p className="font-medium">
                                Module {moduleIndex + 1}: {module.title}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {module.lessons.length} leçon(s)
                              </p>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            {module.lessons.map((lesson, lessonIndex) => (
                              <div
                                key={lesson.id}
                                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                              >
                                <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  {lesson.type === "video" && <Video className="w-4 h-4 text-primary" />}
                                  {lesson.type === "audio" && <Headphones className="w-4 h-4 text-primary" />}
                                  {lesson.type === "text" && <FileText className="w-4 h-4 text-primary" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-sm truncate">{lesson.title}</p>
                                  <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive"
                                    onClick={() => handleDeleteLesson(module.id, lesson.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}

                            <div className="flex items-center gap-2 pt-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-2"
                                onClick={() => {
                                  setSelectedModuleId(module.id);
                                  setNewLessonOpen(true);
                                }}
                              >
                                <Plus className="w-4 h-4" />
                                Ajouter une leçon
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive"
                                onClick={() => handleDeleteModule(module.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer le module
                              </Button>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>

            {/* Add Lesson Dialog */}
            <Dialog open={newLessonOpen} onOpenChange={setNewLessonOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nouvelle leçon</DialogTitle>
                  <DialogDescription>
                    Ajoutez une nouvelle leçon au module.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="lessonTitle">Titre de la leçon *</Label>
                    <Input
                      id="lessonTitle"
                      placeholder="Ex: Introduction aux règles"
                      value={newLesson.title}
                      onChange={(e) =>
                        setNewLesson({ ...newLesson, title: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type de contenu</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: "video", label: "Vidéo", icon: Video },
                        { value: "text", label: "Texte", icon: FileText },
                      ].map(({ value, label, icon: Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            setNewLesson({ ...newLesson, type: value as "video" | "text" })
                          }
                          className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                            newLesson.type === value
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="text-sm font-medium">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lessonDuration">Durée</Label>
                    <Input
                      id="lessonDuration"
                      placeholder="Ex: 15 min"
                      value={newLesson.duration}
                      onChange={(e) =>
                        setNewLesson({ ...newLesson, duration: e.target.value })
                      }
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setNewLessonOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleAddLesson}>Ajouter</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres du cours</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                  <div>
                    <p className="font-medium">Publier le cours</p>
                    <p className="text-sm text-muted-foreground">
                      Rendez votre cours visible aux étudiants
                    </p>
                  </div>
                  <Switch
                    checked={courseData.isPublished}
                    onCheckedChange={(checked) =>
                      setCourseData({ ...courseData, isPublished: checked })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Langue du cours</Label>
                  <Select
                    value={courseData.language}
                    onValueChange={(value) =>
                      setCourseData({ ...courseData, language: value })
                    }
                  >
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="ar">Arabe</SelectItem>
                      <SelectItem value="en">Anglais</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CourseForm;

