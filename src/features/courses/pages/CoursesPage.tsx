import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, BookOpen, Clock, Users, Star, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/components/GlassCard";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Course {
  id: number;
  title: string;
  description: string;
  level: "Débutant" | "Intermédiaire" | "Avancé";
  category: string;
  lessons: number;
  duration: string;
  students: number;
  rating: number;
  image: string;
  instructor: string;
}

const allCourses: Course[] = [
  {
    id: 1,
    title: "Initiation à la lecture du Coran",
    description: "Apprenez les bases de la lecture arabe et les règles fondamentales du Tajwid.",
    level: "Débutant",
    category: "Lecture",
    lessons: 24,
    duration: "6 semaines",
    students: 1250,
    rating: 4.9,
    image: "📖",
    instructor: "Cheikh Ahmad",
  },
  {
    id: 2,
    title: "Mémorisation : Juz Amma",
    description: "Mémorisez les sourates courtes avec des techniques mnémotechniques efficaces.",
    level: "Débutant",
    category: "Mémorisation",
    lessons: 37,
    duration: "8 semaines",
    students: 890,
    rating: 4.8,
    image: "🌙",
    instructor: "Ustadh Youssef",
  },
  {
    id: 3,
    title: "Tajwid Avancé",
    description: "Perfectionnez votre récitation avec les règles avancées de Tajwid.",
    level: "Avancé",
    category: "Tajwid",
    lessons: 18,
    duration: "5 semaines",
    students: 645,
    rating: 4.9,
    image: "🎯",
    instructor: "Cheikh Karim",
  },
  {
    id: 4,
    title: "Les bases du Tajwid",
    description: "Maîtrisez les règles essentielles de prononciation et d'articulation.",
    level: "Débutant",
    category: "Tajwid",
    lessons: 20,
    duration: "4 semaines",
    students: 1100,
    rating: 4.7,
    image: "📚",
    instructor: "Ustadha Fatima",
  },
  {
    id: 5,
    title: "Mémorisation : Juz Tabarak",
    description: "Continuez votre parcours de mémorisation avec les sourates de Juz Tabarak.",
    level: "Intermédiaire",
    category: "Mémorisation",
    lessons: 30,
    duration: "10 semaines",
    students: 520,
    rating: 4.8,
    image: "⭐",
    instructor: "Cheikh Ibrahim",
  },
  {
    id: 6,
    title: "Tafsir : Comprendre le Coran",
    description: "Explorez le sens profond des versets coraniques avec des explications détaillées.",
    level: "Intermédiaire",
    category: "Tafsir",
    lessons: 40,
    duration: "12 semaines",
    students: 780,
    rating: 4.9,
    image: "💡",
    instructor: "Dr. Mohamed",
  },
  {
    id: 7,
    title: "L'arabe coranique pour débutants",
    description: "Apprenez les bases de l'arabe classique pour mieux comprendre le Coran.",
    level: "Débutant",
    category: "Langue arabe",
    lessons: 32,
    duration: "8 semaines",
    students: 950,
    rating: 4.6,
    image: "🔤",
    instructor: "Ustadh Omar",
  },
  {
    id: 8,
    title: "Récitation mélodieuse (Maqamat)",
    description: "Découvrez les différents modes mélodiques pour embellir votre récitation.",
    level: "Avancé",
    category: "Récitation",
    lessons: 15,
    duration: "6 semaines",
    students: 320,
    rating: 4.9,
    image: "🎵",
    instructor: "Qari Abdallah",
  },
];

const levels = ["Débutant", "Intermédiaire", "Avancé"];
const categories = ["Lecture", "Mémorisation", "Tajwid", "Tafsir", "Langue arabe", "Récitation"];

const getLevelStyles = (level: Course["level"]) => {
  switch (level) {
    case "Débutant":
      return "bg-accent text-accent-foreground";
    case "Intermédiaire":
      return "bg-gold/20 text-gold-foreground dark:text-gold";
    case "Avancé":
      return "bg-primary/10 text-primary";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const CoursesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "recent">("popular");

  const filteredCourses = useMemo(() => {
    let filtered = allCourses;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(query) ||
          course.description.toLowerCase().includes(query) ||
          course.instructor.toLowerCase().includes(query)
      );
    }

    // Level filter
    if (selectedLevels.length > 0) {
      filtered = filtered.filter((course) => selectedLevels.includes(course.level));
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((course) => selectedCategories.includes(course.category));
    }

    // Sort
    switch (sortBy) {
      case "popular":
        filtered = [...filtered].sort((a, b) => b.students - a.students);
        break;
      case "rating":
        filtered = [...filtered].sort((a, b) => b.rating - a.rating);
        break;
      case "recent":
        filtered = [...filtered].sort((a, b) => b.id - a.id);
        break;
    }

    return filtered;
  }, [searchQuery, selectedLevels, selectedCategories, sortBy]);

  const toggleLevel = (level: string) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    );
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLevels([]);
    setSelectedCategories([]);
    setSortBy("popular");
  };

  const hasActiveFilters = searchQuery || selectedLevels.length > 0 || selectedCategories.length > 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-20 sm:pt-24">
        {/* Hero Section */}
        <section className="py-8 sm:py-12 lg:py-16 hero-gradient relative overflow-hidden">
          <div className="absolute inset-0 islamic-pattern opacity-20" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm bg-card">
                Catalogue
              </Badge>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
                Explorez nos <span className="gradient-text">cours</span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8">
                Découvrez notre catalogue complet de cours pour apprendre le Coran à votre rythme.
              </p>

              {/* Search Bar */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Rechercher un cours, un sujet, un professeur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-6 text-base bg-card border-border/50"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Filters & Results */}
        <section className="py-6 sm:py-8 lg:py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
              {/* Level Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="justify-between gap-2">
                    <Filter className="w-4 h-4" />
                    Niveau
                    {selectedLevels.length > 0 && (
                      <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                        {selectedLevels.length}
                      </Badge>
                    )}
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-card border-border">
                  {levels.map((level) => (
                    <DropdownMenuCheckboxItem
                      key={level}
                      checked={selectedLevels.includes(level)}
                      onCheckedChange={() => toggleLevel(level)}
                    >
                      {level}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Category Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="justify-between gap-2">
                    <BookOpen className="w-4 h-4" />
                    Catégorie
                    {selectedCategories.length > 0 && (
                      <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                        {selectedCategories.length}
                      </Badge>
                    )}
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-card border-border">
                  {categories.map((category) => (
                    <DropdownMenuCheckboxItem
                      key={category}
                      checked={selectedCategories.includes(category)}
                      onCheckedChange={() => toggleCategory(category)}
                    >
                      {category}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="justify-between gap-2">
                    Trier par
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-card border-border">
                  <DropdownMenuCheckboxItem
                    checked={sortBy === "popular"}
                    onCheckedChange={() => setSortBy("popular")}
                  >
                    Plus populaires
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={sortBy === "rating"}
                    onCheckedChange={() => setSortBy("rating")}
                  >
                    Meilleures notes
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={sortBy === "recent"}
                    onCheckedChange={() => setSortBy("recent")}
                  >
                    Plus récents
                  </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground">
                  <X className="w-4 h-4 mr-2" />
                  Effacer les filtres
                </Button>
              )}

              {/* Results Count */}
              <div className="flex items-center text-sm text-muted-foreground sm:ml-auto">
                {filteredCourses.length} cours trouvé{filteredCourses.length > 1 ? "s" : ""}
              </div>
            </div>

            {/* Active Filters Tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedLevels.map((level) => (
                  <Badge
                    key={level}
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive/20"
                    onClick={() => toggleLevel(level)}
                  >
                    {level}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
                {selectedCategories.map((category) => (
                  <Badge
                    key={category}
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive/20"
                    onClick={() => toggleCategory(category)}
                  >
                    {category}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            )}

            {/* Courses Grid */}
            {filteredCourses.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {filteredCourses.map((course) => (
                  <Link to={`/course/${course.id}`} key={course.id}>
                    <GlassCard className="p-4 sm:p-5 h-full transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
                      {/* Course Image/Icon */}
                      <div className="w-full aspect-video rounded-lg neu-inset flex items-center justify-center mb-4">
                        <span className="text-4xl sm:text-5xl">{course.image}</span>
                      </div>

                      {/* Level & Category */}
                      <div className="flex items-center gap-2 mb-3">
                        <Badge className={cn(getLevelStyles(course.level), "text-xs")}>
                          {course.level}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {course.category}
                        </Badge>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-base sm:text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {course.description}
                      </p>

                      {/* Instructor */}
                      <p className="text-sm text-muted-foreground mb-4">
                        Par <span className="text-foreground font-medium">{course.instructor}</span>
                      </p>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 pt-3 mt-auto">
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{course.lessons} leçons</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{course.duration}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                          <span className="font-medium text-foreground">{course.rating}</span>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-16">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Aucun cours trouvé</h3>
                <p className="text-muted-foreground mb-4">
                  Essayez de modifier vos critères de recherche ou de filtrage.
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Effacer les filtres
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CoursesPage;
