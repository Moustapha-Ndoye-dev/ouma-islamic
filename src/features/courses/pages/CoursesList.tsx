import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, Clock, Users, Star, BookOpen, ChevronDown, Grid3X3, List } from "lucide-react";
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

const courses = [
  {
    id: "1",
    title: "Initiation à la lecture du Coran",
    description: "Apprenez les bases de la lecture coranique avec les règles de Tajwid fondamentales.",
    instructor: "Sheikh Ahmad",
    category: "Lecture",
    level: "Débutant",
    duration: "12 semaines",
    lessonsCount: 24,
    studentsCount: 1234,
    rating: 4.9,
    thumbnail: "/placeholder.svg",
    price: "Gratuit",
    isFeatured: true,
  },
  {
    id: "2",
    title: "Mémorisation du Juz Amma",
    description: "Mémorisez le 30ème Juz du Coran avec une méthode éprouvée et efficace.",
    instructor: "Ustadha Khadija",
    category: "Mémorisation",
    level: "Débutant",
    duration: "16 semaines",
    lessonsCount: 37,
    studentsCount: 892,
    rating: 4.8,
    thumbnail: "/placeholder.svg",
    price: "32 000 FCFA",
    isFeatured: true,
  },
  {
    id: "3",
    title: "Tajwid Intermédiaire",
    description: "Perfectionnez votre récitation avec les règles avancées du Tajwid.",
    instructor: "Sheikh Omar",
    category: "Tajwid",
    level: "Intermédiaire",
    duration: "8 semaines",
    lessonsCount: 15,
    studentsCount: 567,
    rating: 4.9,
    thumbnail: "/placeholder.svg",
    price: "52 000 FCFA",
    isFeatured: false,
  },
  {
    id: "4",
    title: "Tafsir Sourate Al-Baqara",
    description: "Étude approfondie de la plus longue sourate du Coran.",
    instructor: "Dr. Fatima",
    category: "Tafsir",
    level: "Avancé",
    duration: "20 semaines",
    lessonsCount: 40,
    studentsCount: 345,
    rating: 4.7,
    thumbnail: "/placeholder.svg",
    price: "65 000 FCFA",
    isFeatured: false,
  },
  {
    id: "5",
    title: "Les sciences du Coran",
    description: "Introduction aux sciences coraniques et à l'histoire de la révélation.",
    instructor: "Sheikh Ahmad",
    category: "Sciences",
    level: "Intermédiaire",
    duration: "10 semaines",
    lessonsCount: 20,
    studentsCount: 456,
    rating: 4.8,
    thumbnail: "/placeholder.svg",
    price: "45 000 FCFA",
    isFeatured: false,
  },
  {
    id: "6",
    title: "Mémorisation Juz Tabarak",
    description: "Mémorisez le 29ème Juz avec des techniques de répétition efficaces.",
    instructor: "Ustadha Khadija",
    category: "Mémorisation",
    level: "Intermédiaire",
    duration: "14 semaines",
    lessonsCount: 28,
    studentsCount: 678,
    rating: 4.9,
    thumbnail: "/placeholder.svg",
    price: "38 500 FCFA",
    isFeatured: true,
  },
];

const categories = ["Tous", "Lecture", "Mémorisation", "Tajwid", "Tafsir", "Sciences"];
const levels = ["Tous", "Débutant", "Intermédiaire", "Avancé"];

const CoursesList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [selectedLevel, setSelectedLevel] = useState("Tous");
  const [sortBy, setSortBy] = useState("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [priceFilters, setPriceFilters] = useState({
    free: true,
    paid: true,
  });

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Tous" || course.category === selectedCategory;
    const matchesLevel = selectedLevel === "Tous" || course.level === selectedLevel;
    const matchesPrice = (priceFilters.free && course.price === "Gratuit") ||
      (priceFilters.paid && course.price !== "Gratuit");
    return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
  });

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    switch (sortBy) {
      case "popular":
        return b.studentsCount - a.studentsCount;
      case "rating":
        return b.rating - a.rating;
      case "newest":
        return 0;
      case "price-low":
        return (a.price === "Gratuit" ? 0 : parseInt(a.price)) - (b.price === "Gratuit" ? 0 : parseInt(b.price));
      case "price-high":
        return (b.price === "Gratuit" ? 0 : parseInt(b.price)) - (a.price === "Gratuit" ? 0 : parseInt(a.price));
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
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category ? "neu-button" : ""}
                >
                  {category}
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
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {course.isFeatured && (
                        <Badge className="absolute top-3 left-3 bg-primary">
                          Populaire
                        </Badge>
                      )}
                      <Badge
                        variant="secondary"
                        className="absolute top-3 right-3"
                      >
                        {course.price}
                      </Badge>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {course.category}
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
                          {course.lessonsCount} leçons
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-medium text-primary">
                              {course.instructor.split(" ").map((n) => n[0]).join("")}
                            </span>
                          </div>
                          <span className="text-sm font-medium">{course.instructor}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{course.rating}</span>
                          <span className="text-xs text-muted-foreground">
                            ({course.studentsCount})
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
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
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              {course.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {course.level}
                            </Badge>
                            {course.isFeatured && (
                              <Badge className="bg-primary text-xs">Populaire</Badge>
                            )}
                          </div>
                          <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                            {course.title}
                          </h3>
                        </div>
                        <span className="text-lg font-bold text-primary whitespace-nowrap">
                          {course.price}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {course.description}
                      </p>

                      <div className="flex items-center gap-6 mt-3">
                        <span className="text-sm text-muted-foreground">
                          Par {course.instructor}
                        </span>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {course.duration}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <BookOpen className="w-4 h-4" />
                          {course.lessonsCount} leçons
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Users className="w-4 h-4" />
                          {course.studentsCount}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{course.rating}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}

          {/* Empty State */}
          {sortedCourses.length === 0 && (
            <div className="text-center py-16">
              <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-serif font-bold mb-2">Aucun cours trouvé</h3>
              <p className="text-muted-foreground mb-6">
                Essayez de modifier vos filtres ou votre recherche.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Tous");
                  setSelectedLevel("Tous");
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CoursesList;

