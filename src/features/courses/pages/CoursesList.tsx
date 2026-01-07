import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter, Clock, Users, Star, BookOpen, ChevronDown, Grid3X3, List, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { courseService } from "@/services/api.course.service";
import { categoryService } from "@/services/api.category.service";

const CoursesList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedLevel, setSelectedLevel] = useState<string>("Tous");
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceFilters, setPriceFilters] = useState({
    free: true,
    paid: true,
  });

  // Load categories
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryService.getCategories(true),
  });
  const categories = categoriesResponse?.data || [];

  // Load courses
  const { data: coursesResponse, isLoading } = useQuery({
    queryKey: ["courses", selectedCategory, selectedLevel, searchQuery],
    queryFn: () => courseService.getCourses({
      category: selectedCategory ? Number(selectedCategory) : undefined,
      level: selectedLevel !== "Tous" ? selectedLevel : undefined,
      search: searchQuery || undefined,
    }),
  });
  const courses = coursesResponse?.data || [];

  const filteredCourses = courses.filter((course) => {
    const matchesPrice = (priceFilters.free && (!course.price || course.price === 0)) ||
      (priceFilters.paid && course.price && course.price > 0);
    return matchesPrice;
  });

  const levels = ["Tous", "Débutant", "Intermédiaire", "Avancé"];

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    switch (sortBy) {
      case "popular":
        return (b.students_count || 0) - (a.students_count || 0);
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "newest":
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      case "price-low":
        return (a.price || 0) - (b.price || 0);
      case "price-high":
        return (b.price || 0) - (a.price || 0);
      default:
        return 0;
    }
  });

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
                Explorez notre catalogue de cours coraniques conçus par des experts.
              </p>
              
              {/* Search Bar */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher un cours..."
                  className="pl-12 h-14 text-base rounded-xl shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 flex-1">
              <Button
                variant={selectedCategory === "" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("")}
                className={selectedCategory === "" ? "neu-button" : ""}
              >
                Toutes
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === String(category.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(String(category.id))}
                  className={selectedCategory === String(category.id) ? "neu-button" : ""}
                >
                  {category.name}
                </Button>
              ))}
            </div>

            {/* Filter Controls */}
            <div className="flex items-center gap-3">
              {/* Level Filter */}
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Niveau" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Price Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="w-4 h-4" />
                    Prix
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuCheckboxItem
                    checked={priceFilters.free}
                    onCheckedChange={(checked) =>
                      setPriceFilters({ ...priceFilters, free: checked })
                    }
                  >
                    Gratuit
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={priceFilters.paid}
                    onCheckedChange={(checked) =>
                      setPriceFilters({ ...priceFilters, paid: checked })
                    }
                  >
                    Payant
                  </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Trier par" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Plus populaires</SelectItem>
                  <SelectItem value="rating">Mieux notés</SelectItem>
                  <SelectItem value="newest">Plus récents</SelectItem>
                  <SelectItem value="price-low">Prix croissant</SelectItem>
                  <SelectItem value="price-high">Prix décroissant</SelectItem>
                </SelectContent>
              </Select>

              {/* View Mode */}
              <div className="hidden md:flex items-center border rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${viewMode === "grid" ? "bg-muted" : ""}`}
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${viewMode === "list" ? "bg-muted" : ""}`}
                  onClick={() => setViewMode("list")}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <p className="text-sm text-muted-foreground mb-6">
            {sortedCourses.length} cours trouvé{sortedCourses.length > 1 ? "s" : ""}
          </p>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Courses Grid */}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedCourses.map((course) => (
                    <Link
                      key={course.id}
                      to={`/course/${course.id}`}
                      className="group"
                    >
                      <article className="neu-card overflow-hidden h-full flex flex-col">
                        {/* Thumbnail */}
                        <div className="relative aspect-video bg-muted overflow-hidden">
                          {course.thumbnail ? (
                            <img
                              src={course.thumbnail}
                              alt={course.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/10">
                              <BookOpen className="w-12 h-12 text-primary/30" />
                            </div>
                          )}
                          {course.featured && (
                            <Badge className="absolute top-3 left-3 bg-primary">
                              Populaire
                            </Badge>
                          )}
                          <Badge
                            variant="secondary"
                            className="absolute top-3 right-3"
                          >
                            {course.price ? `${course.price} FCFA` : "Gratuit"}
                          </Badge>
                        </div>

                        {/* Content */}
                        <div className="p-5 flex flex-col flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              {course.category?.name || "Non catégorisé"}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                          {course.level}
                        </Badge>
                      </div>

                      <h3 className="font-serif font-bold text-lg text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {course.title}
                      </h3>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                        {course.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {course.duration}
                        </div>
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          {course.lessons_count || 0} leçon{course.lessons_count !== 1 ? "s" : ""}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        {course.instructor && (
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-xs font-medium text-primary">
                                {course.instructor.first_name[0]}{course.instructor.last_name[0]}
                              </span>
                            </div>
                            <span className="text-sm font-medium">
                              {course.instructor.first_name} {course.instructor.last_name}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{course.rating || "N/A"}</span>
                          <span className="text-xs text-muted-foreground">
                            ({course.students_count || 0})
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : sortedCourses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucun cours trouvé.</p>
            </div>
          ) : (
            /* List View */
            <div className="space-y-4">
              {sortedCourses.map((course) => (
                <Link
                  key={course.id}
                  to={`/course/${course.id}`}
                  className="group"
                >
                  <article className="neu-card p-4 flex gap-4">
                    {/* Thumbnail */}
                    <div className="relative w-48 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10">
                          <BookOpen className="w-8 h-8 text-primary/30" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              {course.category?.name || "Non catégorisé"}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {course.level}
                            </Badge>
                            {course.featured && (
                              <Badge className="bg-primary text-xs">Populaire</Badge>
                            )}
                          </div>
                          <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                            {course.title}
                          </h3>
                        </div>
                        <span className="text-lg font-bold text-primary whitespace-nowrap">
                          {course.price ? `${course.price} FCFA` : "Gratuit"}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {course.description}
                      </p>

                      <div className="flex items-center gap-6 mt-3">
                        {course.instructor && (
                          <span className="text-sm text-muted-foreground">
                            Par {course.instructor.first_name} {course.instructor.last_name}
                          </span>
                        )}
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {course.duration || "N/A"}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <BookOpen className="w-4 h-4" />
                          {course.lessons_count || 0} leçon{course.lessons_count !== 1 ? "s" : ""}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          {course.students_count || 0}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{course.rating || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}

            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CoursesList;

