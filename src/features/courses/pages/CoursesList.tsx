import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, BookOpen, Users, Star, Loader2, ChevronRight, Filter, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { courseService } from "@/services/api.course.service";
import { categoryService } from "@/services/api.category.service";
import { enrollmentService } from "@/services/api.enrollment.service";
import { lessonProgressService } from "@/services/api.lesson-progress.service";
import { quranVerseProgressService } from "@/services/api.quran-verse-progress.service";
import { quranService } from "@/services/quran.service";
import { isAuthenticated } from "@/hooks/useCurrentUser";
import { ROUTES } from "@/config/routes";
import type { Progress } from "@/types";

interface CourseCard {
  id: number;
  title: string;
  description?: string;
  thumbnail?: string | null;
  level?: string;
  students_count?: number;
  lessons_count?: number;
  rating?: number | null;
  price?: number | null;
  category?: string;
  isQuran?: boolean;
  surahId?: number;
}

// Helper function to calculate total courses
const calculateTotalCourses = (filtered: Record<string, CourseCard[]>): number => {
  return Object.values(filtered).reduce((sum, courses) => sum + courses.length, 0);
};

// Helper function to filter courses by category (extracted to reduce nesting)
const filterCoursesByCategory = (
  coursesByCategory: Record<string, CourseCard[]>,
  selectedCategory: string,
  categories: Array<{ id: number; name: string; slug: string }> | undefined,
  apiCourses: Array<{ id: number; category_id: number }> | undefined,
  apiCourseCards: CourseCard[]
): Record<string, CourseCard[]> => {
  console.log("[CoursesList] Groupement des cours par catégorie:", {
    selectedCategory,
    coursesCount: apiCourseCards.length,
    categoriesCount: Object.keys(coursesByCategory).length,
    categories: Object.keys(coursesByCategory)
  });

  if (selectedCategory === "all") {
    console.log("[CoursesList] Aucun filtre - affichage de toutes les catégories");
    return coursesByCategory;
  }

  const selectedCat = categories?.find((c) => c.id.toString() === selectedCategory);
  if (!selectedCat) {
    console.log("[CoursesList] ⚠️ Catégorie sélectionnée non trouvée:", selectedCategory);
    return {};
  }

  console.log("[CoursesList] ✅ Catégorie trouvée:", selectedCat.name);

  const categoryEntries = Object.entries(coursesByCategory);
  const courseMatchesCategory = (course: { category_id: number } | undefined): boolean => {
    return course ? course.category_id === selectedCat.id : false;
  };

  const findOriginalCourse = (courseId: number) => {
    return apiCourses?.find(c => c.id === courseId);
  };

  const courseCardMatchesCategory = (course: CourseCard): boolean => {
    const originalCourse = findOriginalCourse(course.id);
    return originalCourse ? courseMatchesCategory(originalCourse) : false;
  };

  const categoryGroupMatches = (categoryName: string, courses: CourseCard[]): boolean => {
    const matchesByName = categoryName === selectedCat.name;
    const matchesByCourseCategory = courses.some(courseCardMatchesCategory);
    return matchesByName || matchesByCourseCategory;
  };

  const filterCategoryEntry = ([categoryName, courses]: [string, CourseCard[]]): boolean => {
    const matches = categoryGroupMatches(categoryName, courses);
    console.log("[CoursesList] Comparaison:", {
      categoryName,
      selectedCatName: selectedCat.name,
      selectedCatId: selectedCat.id,
      matches,
      coursesCount: courses.length
    });
    return matches;
  };

  const filtered = Object.fromEntries(
    categoryEntries.filter(filterCategoryEntry)
  );

  if (Object.keys(filtered).length === 0 && apiCourseCards.length > 0) {
    console.log("[CoursesList] Aucun match par nom, création directe depuis les cours filtrés");
    const directFiltered = apiCourseCards.filter(courseCardMatchesCategory);

    if (directFiltered.length > 0) {
      return {
        [selectedCat.name]: directFiltered
      };
    }
  }

  console.log("[CoursesList] Résultat filtré:", {
    categories: Object.keys(filtered),
    totalCourses: calculateTotalCourses(filtered)
  });
  return filtered;
};

const CoursesList = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    if (isAuthenticated() && !quranService.hasCompletedAssessment()) {
      navigate(ROUTES.QURAN_ASSESSMENT, { replace: true });
    }
  }, [navigate]);

  // Load categories
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryService.getCategories(true),
  });
  const categories = useMemo(() => {
    const cats = categoriesResponse?.data || [];
    console.log("[CoursesList] Catégories chargées:", cats);
    return cats;
  }, [categoriesResponse?.data]);

  // Find Al Quran category
  const alQuranCategory = useMemo(
    () => categories.find((c) => c.name.toLowerCase() === "al quran" || c.slug === "al-quran"),
    [categories]
  );

  // Find "Apprentissage du Coran" category (Al Quran is linked to this category on client side)
  const apprentissageCategory = useMemo(
    () => {
      const found = categories.find((c) =>
        c.name.toLowerCase() === "apprentissage du coran" ||
        c.slug === "apprentissage-du-coran" ||
        c.name.toLowerCase().includes("apprentissage")
      );
      console.log("[CoursesList] Catégorie 'Apprentissage du Coran' trouvée:", found);
      return found;
    },
    [categories]
  );

  // Other categories (excluding Al Quran)
  const otherCategories = useMemo(
    () => {
      const filtered = categories.filter((c) => {
        const nameLower = c.name.toLowerCase();
        return nameLower !== "al quran" && c.slug !== "al-quran";
      });
      console.log("[CoursesList] Autres catégories (pour le select):", filtered);
      return filtered;
    },
    [categories]
  );

  // Load courses from API (excluding Al Quran if it exists)
  const { data: coursesResponse, isLoading: isLoadingCourses } = useQuery({
    queryKey: ["courses", searchQuery, selectedCategory],
    queryFn: () => courseService.getCourses({
      search: searchQuery || undefined,
      category: selectedCategory === "all" ? undefined : Number.parseInt(selectedCategory, 10),
    }),
  });
  const apiCourses = useMemo(() => {
    const courses = coursesResponse?.data || [];
    console.log("[CoursesList] Cours chargés depuis l'API:", courses.length);
    return courses;
  }, [coursesResponse?.data]);

  // Load user enrollments to check course status
  const { data: enrollmentsResponse } = useQuery({
    queryKey: ["enrollments", "student"],
    queryFn: () => enrollmentService.getEnrollments(),
  });
  const enrollments = enrollmentsResponse?.data || [];

  // Load progress to compute real completion
  const { data: progressResponse } = useQuery({
    queryKey: ["lesson-progress", "student"],
    queryFn: () => lessonProgressService.getProgress(),
  });
  const allProgress = progressResponse?.data || [];

  // Quran stats
  const quranCourseIds = apiCourses.filter((c) => c.surah_id).map((c) => c.id);
  const { data: quranStatsResponses } = useQuery({
    queryKey: ["quran-stats-courses", quranCourseIds],
    queryFn: async () => {
      const statsPromises = quranCourseIds.map(async (id) => {
        try {
          const response = await quranVerseProgressService.getStats(id);
          return { courseId: id, stats: response.data };
        } catch {
          return { courseId: id, stats: null };
        }
      });
      return Promise.all(statsPromises);
    },
    enabled: quranCourseIds.length > 0,
  });

  // Helper: is a course completed (based on real progress)?
  const isCourseCompleted = (courseId: number): boolean => {
    const isQuran = quranCourseIds.includes(courseId);
    if (isQuran) {
      const stats = quranStatsResponses?.find((s) => s.courseId === courseId)?.stats;
      return !!stats && stats.progress_percentage >= 100;
    }
    const courseProgress = allProgress.filter((p: Progress) => p.course_id === courseId);
    if (courseProgress.length === 0) return false;
    const pct = Math.round(courseProgress.reduce((acc: number, p: Progress) => acc + (p.progress_percentage || 0), 0) / courseProgress.length);
    return pct >= 100;
  };

  // Helper: is user enrolled in a course?
  const getEnrollment = (courseId: number) => enrollments.find((e) => e.course_id === courseId);

  // Al Quran courses - redirect to dedicated page
  const hasAlQuranCategory = !!alQuranCategory;

  // Convert API courses to course cards
  const apiCourseCards: CourseCard[] = useMemo(() => {
    const filtered = apiCourses
      .filter((course) => {
        // Exclude only the "Al Quran" category (ID 5) - not "Apprentissage du Coran" (ID 3)
        // Al Quran category is just for display purposes, actual courses should be in "Apprentissage du Coran"
        if (alQuranCategory?.id === course.category_id) {
          return false;
        }
        return true;
      })
      .map((course) => ({
        id: course.id,
        title: course.title,
        description: course.description,
        thumbnail: course.thumbnail,
        level: course.level,
        students_count: course.students_count,
        lessons_count: course.lessons_count,
        rating: course.rating,
        price: course.price,
        category: course.category?.name,
        isQuran: false,
      }));
    console.log("[CoursesList] Cours après filtrage:", filtered.length);
    return filtered;
  }, [apiCourses, alQuranCategory]);

  // Group courses by category
  const coursesByCategory = useMemo(() => {
    const grouped: Record<string, CourseCard[]> = {};

    // Add API courses by their category
    apiCourseCards.forEach((course) => {
      const categoryName = course.category || "Autres";
      console.log("[CoursesList] Groupement cours:", {
        courseTitle: course.title,
        categoryName: categoryName,
        categoryId: course.id
      });
      if (!grouped[categoryName]) {
        grouped[categoryName] = [];
      }
      grouped[categoryName].push(course);
    });

    console.log("[CoursesList] Groupes créés:", Object.keys(grouped), "avec", Object.values(grouped).map(c => c.length).join(", "), "cours");
    return grouped;
  }, [apiCourseCards]);

  // Filter courses by selected category
  const filteredCoursesByCategory = useMemo(
    () => filterCoursesByCategory(coursesByCategory, selectedCategory, categories, apiCourses, apiCourseCards),
    [coursesByCategory, selectedCategory, categories, apiCourses, apiCourseCards]
  );

  // Check if there are any courses or categories to display
  // Al Quran is always shown, or when "Apprentissage du Coran" is selected (client-side mock)
  const shouldShowAlQuran = hasAlQuranCategory && (
    selectedCategory === "all" ||
    selectedCategory === alQuranCategory?.id.toString() ||
    selectedCategory === apprentissageCategory?.id.toString()
  );

  console.log("[CoursesList] Affichage Al Quran:", {
    hasAlQuranCategory,
    selectedCategory,
    alQuranCategoryId: alQuranCategory?.id,
    apprentissageCategoryId: apprentissageCategory?.id,
    shouldShowAlQuran
  });

  const hasContent = shouldShowAlQuran || Object.keys(filteredCoursesByCategory).length > 0;

  const isLoading = isLoadingCourses;

  // Render loading state
  const renderLoadingState = () => (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  // Render empty state when no content
  const renderEmptyState = (hasSearch: boolean) => (
    <Card className="py-12 text-center">
      <CardContent>
        <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">
          {hasSearch ? "Aucun cours trouvé" : "Aucun cours disponible"}
        </h3>
        <p className="text-muted-foreground">
          {hasSearch ? "Essayez une autre recherche." : "Les cours seront ajoutés par l'administrateur."}
        </p>
      </CardContent>
    </Card>
  );

  // Render Al Quran section
  const renderAlQuranSection = () => (
    <section>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold mb-2">Al Quran</h2>
          <p className="text-muted-foreground">
            Mémorisation du Coran organisée par Juz et Hizb
          </p>
        </div>
        <Link to={ROUTES.QURAN_COURSES}>
          <Button className="gap-2">
            Voir tous les cours Al Quran
            <ChevronRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-1">Apprentissage du Coran</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Apprenez et mémorisez le Coran sourate par sourate, organisé par Juz (1 à 30) et Hizb.
                Le système de déblocage progressif vous guide dans votre apprentissage.
              </p>
              <Link to={ROUTES.QURAN_COURSES}>
                <Button variant="outline" size="sm" className="gap-2">
                  Accéder aux cours Al Quran
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );

  // Render course stats (lessons, students, rating)
  const renderCourseStats = (course: CourseCard) => (
    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
      {course.lessons_count !== undefined && course.lessons_count > 0 && (
        <div className="flex items-center gap-1">
          <BookOpen className="w-4 h-4" />
          <span>{course.lessons_count} leçon{course.lessons_count > 1 ? "s" : ""}</span>
        </div>
      )}
      {course.students_count !== undefined && course.students_count !== null && course.students_count > 0 && (
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span>{course.students_count}</span>
        </div>
      )}
      {course.rating !== null && course.rating !== undefined && course.rating > 0 && (
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
          <span>{course.rating.toFixed(1)}</span>
        </div>
      )}
    </div>
  );

  // Render course card
  const renderCourseCard = (course: CourseCard) => {
    const enrollment = getEnrollment(course.id);
    const completed = enrollment ? isCourseCompleted(course.id) : false;

    return (
      <Card key={course.id} className="group hover:shadow-lg transition-shadow">
        <div className="relative h-48 bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-16 h-16 text-primary/20" />
            </div>
          )}
          {completed && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-green-500 gap-1">
                <CheckCircle2 className="w-3 h-3" /> Terminé
              </Badge>
            </div>
          )}
        </div>
        <CardHeader>
          <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </CardTitle>
          <CardDescription className="line-clamp-2">
            {course.description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderCourseStats(course)}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {course.level && (
                <Badge variant="outline">{course.level}</Badge>
              )}
              {course.price !== null && course.price !== undefined && (
                <span className="font-semibold">
                  {course.price === 0 ? "Gratuit" : `${course.price.toLocaleString()} FCFA`}
                </span>
              )}
            </div>
            <Link to={ROUTES.COURSE_DETAIL(course.id.toString())}>
              {completed ? (
                <Button size="sm" variant="outline" className="gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Terminé
                </Button>
              ) : (
                <Button size="sm" className="gap-2">
                  Voir le cours
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  };

  // Render category section
  const renderCategorySection = (categoryName: string, courses: CourseCard[]) => {
    const category = categories.find((c) => c.name === categoryName);
    const isAlQuranCategory = category && (category.slug === "al-quran" || category.name.toLowerCase() === "al quran");

    return (
      <section key={categoryName}>
        <div className="mb-6">
          <Card className={isAlQuranCategory ? "border-primary/20 bg-primary/5" : "border-2"}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-serif font-bold mb-1">{categoryName}</h2>
                    <p className="text-muted-foreground">
                      {courses.length} {courses.length === 1 ? "cours disponible" : "cours disponibles"}
                      {category?.description && ` • ${category.description}`}
                    </p>
                  </div>
                </div>
                {isAlQuranCategory && (
                  <Link to={ROUTES.QURAN_COURSES}>
                    <Button className="gap-2">
                      Voir tous les cours Al Quran
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(renderCourseCard)}
        </div>
      </section>
    );
  };

  // Render main courses content
  const renderCoursesContent = () => {
    if (isLoading) {
      return renderLoadingState();
    }

    if (!hasContent && !searchQuery) {
      return renderEmptyState(false);
    }

    if (!hasContent && searchQuery) {
      return renderEmptyState(true);
    }

    return (
      <div className="space-y-12">
        {shouldShowAlQuran && renderAlQuranSection()}
        {Object.entries(filteredCoursesByCategory).map(([categoryName, courses]) =>
          renderCategorySection(categoryName, courses)
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary/5 to-background py-12 mb-8">
          <div className="container mx-auto px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                Nos Cours
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Explorez notre catalogue de cours organisés par catégorie.
              </p>

              {/* Search Bar and Filters */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-4xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Rechercher un cours..."
                    className="pl-12 h-14 text-base rounded-xl shadow-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-64">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="h-14 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-muted-foreground" />
                        <SelectValue placeholder="Toutes les catégories">
                          {selectedCategory === "all"
                            ? "Toutes les catégories"
                            : otherCategories.find((c) => c.id.toString() === selectedCategory)?.name || "Toutes les catégories"}
                        </SelectValue>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les catégories</SelectItem>
                      {otherCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 lg:px-8">
          {renderCoursesContent()}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CoursesList;
