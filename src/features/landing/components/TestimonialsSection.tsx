import { Star, Quote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/shared/components/GlassCard";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";
import { UserAvatar } from "@/components/shared/components/UserAvatar";
import { cn } from "@/lib/utils";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  avatar: string;
  content: string;
  rating: number;
  country: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Fatima Diallo",
    role: "Étudiante depuis 8 mois",
    avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop&crop=face",
    content: "Al-Quran Academy a transformé ma façon d'apprendre le Coran. Les professeurs sont patients et les cours sont très bien structurés. J'ai mémorisé Juz Amma en seulement 3 mois!",
    rating: 5,
    country: "🇸🇳 Sénégal",
  },
  {
    id: 2,
    name: "Ahmed Ben Salem",
    role: "Étudiant depuis 1 an",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    content: "En tant que professionnel avec peu de temps libre, j'apprécie la flexibilité de la plateforme. Je peux étudier à mon rythme tout en bénéficiant d'un suivi personnalisé.",
    rating: 5,
    country: "🇫🇷 France",
  },
  {
    id: 3,
    name: "Khadija Ouédraogo",
    role: "Étudiante depuis 6 mois",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
    content: "Le cours de Tajwid m'a permis de corriger des erreurs que je faisais depuis des années. La qualité audio des récitations est exceptionnelle.",
    rating: 5,
    country: "🇨🇮 Côte d'Ivoire",
  },
  {
    id: 4,
    name: "Youssef El Amrani",
    role: "Professeur partenaire",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    content: "Enseigner sur Al-Quran Academy est un vrai plaisir. La plateforme offre tous les outils nécessaires pour créer des cours de qualité et suivre la progression des étudiants.",
    rating: 5,
    country: "🇲🇦 Maroc",
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-12 sm:py-20 lg:py-28 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div 
          ref={ref}
          className={cn(
            "text-center max-w-3xl mx-auto mb-8 sm:mb-12 lg:mb-16 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          )}
        >
          <Badge variant="outline" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm">
            Témoignages
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Ce que disent nos <span className="gradient-text">étudiants</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground px-2">
            Découvrez les retours de notre communauté d'apprenants du monde entier.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <GlassCard
              key={testimonial.id}
              className={cn(
                "p-4 sm:p-6 transition-all duration-700",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              )}
              style={{ transitionDelay: `${index * 100}ms` } as React.CSSProperties}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Quote Icon */}
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Quote className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  {/* Rating */}
                  <div className="flex items-center gap-0.5 sm:gap-1 mb-2 sm:mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 sm:w-4 sm:h-4 fill-gold text-gold" />
                    ))}
                  </div>

                  {/* Content */}
                  <p className="text-sm sm:text-base text-foreground mb-3 sm:mb-4 leading-relaxed">
                    "{testimonial.content}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <UserAvatar 
                      src={testimonial.avatar} 
                      name={testimonial.name} 
                      size="sm" 
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-xs sm:text-sm truncate">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {testimonial.role} • {testimonial.country}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Trust Stats */}
        <div className={cn(
          "mt-8 sm:mt-12 lg:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-3xl mx-auto transition-all duration-700 delay-500",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        )}>
          {[
            { value: "4.9/5", label: "Note moyenne" },
            { value: "2,500+", label: "Avis 5 étoiles" },
            { value: "45", label: "Pays représentés" },
            { value: "98%", label: "Recommandent" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold gradient-text mb-1">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;