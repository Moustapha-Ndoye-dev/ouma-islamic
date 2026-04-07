import { Users, BookOpen, Award, TrendingUp, Clock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";

interface Stat {
  icon: React.ElementType;
  value: string;
  label: string;
  description: string;
  gradient?: "primary" | "gold" | "none";
}

const stats: Stat[] = [
  {
    icon: Users,
    value: "5 000+",
    label: "Étudiants actifs",
    description: "Rejoignez une communauté grandissante d'apprenants passionnés",
    gradient: "primary",
  },
  {
    icon: BookOpen,
    value: "120+",
    label: "Leçons disponibles",
    description: "Un contenu riche et varié pour tous les niveaux",
    gradient: "gold",
  },
  {
    icon: Award,
    value: "98%",
    label: "Taux de satisfaction",
    description: "Nos étudiants recommandent notre plateforme",
    gradient: "primary",
  },
  {
    icon: TrendingUp,
    value: "85%",
    label: "Taux de complétion",
    description: "Nos cours sont conçus pour vous accompagner jusqu'au bout",
    gradient: "gold",
  },
  {
    icon: Clock,
    value: "24/7",
    label: "Accès illimité",
    description: "Apprenez à votre rythme, quand vous voulez",
    gradient: "none",
  },
  {
    icon: Star,
    value: "4.9/5",
    label: "Note moyenne",
    description: "Reconnue par des milliers d'apprenants",
    gradient: "primary",
  },
];

const StatsSection = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section className="py-12 sm:py-20 lg:py-28 hero-gradient relative overflow-hidden">
      <div className="absolute inset-0 islamic-pattern opacity-20" />
      
      <div className="container mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div 
          ref={ref}
          className={cn(
            "text-center max-w-3xl mx-auto mb-8 sm:mb-12 lg:mb-16 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          )}
        >
          <Badge variant="outline" className="mb-3 sm:mb-4 px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm bg-card">
            Impact & Résultats
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Des résultats qui <span className="gradient-gold-text">parlent d'eux-mêmes</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground px-2">
            Rejoignez des milliers d'apprenants qui transforment leur relation avec le Coran chaque jour
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-6xl mx-auto">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className={cn(
                  "neu-card p-6 sm:p-8 relative transition-all duration-700 hover:scale-105",
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                )}
                style={{ transitionDelay: `${index * 100}ms` } as React.CSSProperties}
              >
                {/* Icon */}
                <div className={cn(
                  "w-12 h-12 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center mb-4 sm:mb-6",
                  stat.gradient === "primary" && "bg-primary/10 text-primary",
                  stat.gradient === "gold" && "bg-gold/10 text-gold",
                  stat.gradient === "none" && "bg-muted text-foreground"
                )}>
                  <Icon className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>

                {/* Value */}
                <div className="mb-2">
                  <div className={cn(
                    "text-3xl sm:text-4xl lg:text-5xl font-bold mb-1",
                    stat.gradient === "primary" && "text-primary",
                    stat.gradient === "gold" && "gradient-gold-text",
                    stat.gradient === "none" && "text-foreground"
                  )}>
                    {stat.value}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                    {stat.label}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-sm sm:text-base text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-8 sm:mt-12 lg:mt-16">
          <p className="text-base sm:text-lg text-muted-foreground mb-4">
            Prêt à commencer votre parcours d'apprentissage ?
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm sm:text-base">
            <div className="flex items-center gap-2 text-foreground">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>Accès 100% gratuit</span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <div className="w-2 h-2 rounded-full bg-gold animate-pulse" style={{ animationDelay: '0.5s' }} />
              <span>Sans engagement</span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '1s' }} />
              <span>Commencez maintenant</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsSection;





