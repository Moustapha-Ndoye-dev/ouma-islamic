import { BookOpen, Clock, Users, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Course {
  id: number;
  title: string;
  description: string;
  level: "Débutant" | "Intermédiaire" | "Avancé";
  lessons: number;
  duration: string;
  students: number;
  rating: number;
  image: string;
  featured?: boolean;
}

const courses: Course[] = [
  {
    id: 1,
    title: "Initiation à la lecture du Coran",
    description: "Apprenez les bases de la lecture arabe et les règles du Tajwid pour réciter correctement.",
    level: "Débutant",
    lessons: 24,
    duration: "6 semaines",
    students: 1250,
    rating: 4.9,
    image: "📖",
    featured: true,
  },
  {
    id: 2,
    title: "Mémorisation : Juz Amma",
    description: "Mémorisez les sourates courtes avec des techniques mnémotechniques efficaces.",
    level: "Débutant",
    lessons: 37,
    duration: "8 semaines",
    students: 890,
    rating: 4.8,
    image: "🌙",
  },
  {
    id: 3,
    title: "Tajwid Intermédiaire",
    description: "Perfectionnez votre récitation avec les règles avancées de Tajwid.",
    level: "Intermédiaire",
    lessons: 18,
    duration: "5 semaines",
    students: 645,
    rating: 4.9,
    image: "🎯",
  },
  {
    id: 4,
    title: "Tafsir : Comprendre le Coran",
    description: "Étudiez l'exégèse coranique pour une compréhension profonde des versets.",
    level: "Avancé",
    lessons: 42,
    duration: "12 semaines",
    students: 320,
    rating: 5.0,
    image: "💡",
  },
];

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

const CoursesSection = () => {
  return (
    <section id="cours" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm">
            Nos Cours
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Des parcours <span className="gradient-text">structurés</span> pour tous les niveaux
          </h2>
          <p className="text-lg text-muted-foreground">
            Choisissez parmi notre sélection de cours créés par des professeurs certifiés, 
            adaptés à votre niveau et vos objectifs.
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {courses.map((course, index) => (
            <article
              key={course.id}
              className={`group neu-card p-6 flex flex-col ${
                course.featured ? "md:col-span-2 md:row-span-1" : ""
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl neu-inset flex items-center justify-center text-2xl">
                  {course.image}
                </div>
                <Badge className={getLevelStyles(course.level)}>
                  {course.level}
                </Badge>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                {course.title}
              </h3>
              <p className="text-muted-foreground text-sm mb-4 flex-grow">
                {course.description}
              </p>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>{course.lessons} leçons</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>{course.students.toLocaleString()}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-gold text-gold" />
                  <span className="font-semibold">{course.rating}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="group/btn text-primary hover:text-primary hover:bg-accent"
                >
                  Voir le cours
                  <ArrowRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button size="lg" variant="outline" className="group">
            Voir tous les cours
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CoursesSection;