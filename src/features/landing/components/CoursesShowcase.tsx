import { BookOpen, Clock, Users, Star, ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/shared/components/GlassCard";
import { useScrollAnimation } from "@/shared/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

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
    description: "Apprenez les bases de la lecture arabe et les règles fondamentales du Tajwid.",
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
    title: "Tajwid Avancé",
    description: "Perfectionnez votre récitation avec les règles avancées de Tajwid.",
    level: "Avancé",
    lessons: 18,
    duration: "5 semaines",
    students: 645,
    rating: 4.9,
    image: "🎯",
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

const CoursesShowcase = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="cours" className="py-20 lg:py-28 hero-gradient relative overflow-hidden">
      <div className="absolute inset-0 islamic-pattern opacity-20" />
      
      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div 
          ref={ref}
          className={cn(
            "text-center max-w-3xl mx-auto mb-12 lg:mb-16 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          )}
        >
          <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm bg-card">
            Nos Cours
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Des parcours <span className="gradient-text">structurés</span> pour tous
          </h2>
          <p className="text-lg text-muted-foreground">
            Choisissez parmi notre sélection de cours créés par des professeurs certifiés.
          </p>
        </div>

        {/* Featured Course */}
        <div className={cn(
          "mb-12 transition-all duration-700 delay-200",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        )}>
          <GlassCard className="p-8 md:p-10">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <Badge className="mb-4 bg-gold/20 text-gold-foreground border-gold/30">
                  ⭐ Cours le plus populaire
                </Badge>
                <h3 className="text-2xl md:text-3xl font-bold mb-4">
                  {courses[0].title}
                </h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {courses[0].description} Ce cours complet vous guidera pas à pas dans l'apprentissage 
                  de la lecture arabe, avec des exercices pratiques et des récitations audio.
                </p>
                
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-2 text-sm">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>{courses[0].lessons} leçons</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{courses[0].duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-primary" />
                    <span>{courses[0].students.toLocaleString()} étudiants</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    <span className="font-semibold">{courses[0].rating}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Link to="/course/1">
                    <Button className="neu-button">
                      Commencer le cours
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                  <Button variant="outline" className="group">
                    <Play className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                    Aperçu
                  </Button>
                </div>
              </div>

              <div className="relative">
                <div className="aspect-video rounded-xl neu-inset p-8 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-6xl mb-4 block">{courses[0].image}</span>
                    <p className="font-arabic text-2xl text-primary" dir="rtl">
                      الفاتحة
                    </p>
                  </div>
                </div>
                {/* Decorative elements */}
                <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-primary/10 animate-float" />
                <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-gold/10 animate-float" style={{ animationDelay: '2s' }} />
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Other Courses */}
        <div className="grid md:grid-cols-2 gap-6">
          {courses.slice(1).map((course, index) => (
            <Link to={`/course/${course.id}`} key={course.id}>
              <GlassCard 
                className={cn(
                  "p-6 transition-all duration-700 hover:scale-[1.02]",
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                )}
                style={{ transitionDelay: `${(index + 3) * 100}ms` } as React.CSSProperties}
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl neu-inset flex items-center justify-center text-3xl flex-shrink-0">
                    {course.image}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getLevelStyles(course.level)}>
                        {course.level}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-gold text-gold" />
                        <span className="font-semibold text-sm">{course.rating}</span>
                      </div>
                    </div>
                    <h3 className="font-bold mb-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{course.lessons} leçons</span>
                      <span>•</span>
                      <span>{course.duration}</span>
                      <span>•</span>
                      <span>{course.students} étudiants</span>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Button size="lg" variant="outline" className="group bg-card/50 backdrop-blur-sm">
            Voir tous les cours
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CoursesShowcase;