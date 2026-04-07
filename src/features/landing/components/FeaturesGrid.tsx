import { 
  GraduationCap, 
  Video, 
  BarChart3, 
  Users, 
  Headphones, 
  Shield,
  Zap,
  Globe
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: GraduationCap,
    title: "Professeurs Certifiés Al-Azhar",
    description: "Apprenez avec des enseignants diplômés des meilleures institutions islamiques mondiales.",
    gradient: 'primary' as const,
    featured: true,
  },
  {
    icon: Video,
    title: "Cours HD",
    description: "Vidéos et supports textuels de haute qualité pour un apprentissage optimal.",
    gradient: 'none' as const,
    featured: false,
  },
  {
    icon: BarChart3,
    title: "Suivi Intelligent",
    description: "Visualisez votre progression avec des analytics détaillés et des rapports personnalisés.",
    gradient: 'primary' as const,
    featured: false,
  },
  {
    icon: Users,
    title: "Communauté Active",
    description: "Rejoignez des milliers d'apprenants motivés du monde entier et partagez votre parcours.",
    gradient: 'gold' as const,
    featured: false,
  },
  {
    icon: Headphones,
    title: "Support 24/7",
    description: "Assistance pédagogique disponible à tout moment pour répondre à vos questions.",
    gradient: 'none' as const,
    featured: false,
  },
  {
    icon: Shield,
    title: "Sécurité & Confidentialité",
    description: "Vos données sont protégées selon les standards les plus stricts de sécurité.",
    gradient: 'none' as const,
    featured: false,
  },
  {
    icon: Zap,
    title: "Apprentissage Adaptatif",
    description: "Notre plateforme s'adapte à votre rythme et vos objectifs personnels d'apprentissage.",
    gradient: 'primary' as const,
    featured: false,
  },
  {
    icon: Globe,
    title: "Accessible Partout",
    description: "Étudiez depuis n'importe où, sur tous vos appareils, à tout moment.",
    gradient: 'none' as const,
    featured: false,
  },
];

const FeaturesGrid = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  const getGradientClass = (gradient: string) => {
    switch (gradient) {
      case 'primary':
        return 'bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20 dark:from-primary/15 dark:via-primary/8';
      case 'gold':
        return 'bg-gradient-to-br from-gold/10 via-gold/5 to-transparent border-gold/20 dark:from-gold/15 dark:via-gold/8';
      default:
        return 'bg-card/50 border-border';
    }
  };

  const getIconBgClass = (gradient: string) => {
    switch (gradient) {
      case 'primary':
        return 'bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary';
      case 'gold':
        return 'bg-gold/15 text-gold dark:bg-gold/20 dark:text-gold';
      default:
        return 'bg-muted text-foreground';
    }
  };

  return (
    <section id="fonctionnalites" className="py-12 sm:py-20 lg:py-28 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 islamic-pattern opacity-20" />
      
      <div className="container mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div 
          ref={ref}
          className={cn(
            "text-center max-w-3xl mx-auto mb-12 sm:mb-16 lg:mb-20 transition-all duration-700",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          )}
        >
          <Badge variant="outline" className="mb-4 sm:mb-6 px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm bg-card">
            Fonctionnalités
          </Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6">
            Tout ce qu'il faut pour{" "}
            <span className="gradient-gold-text">exceller</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground px-2">
            Une plateforme complète conçue pour maximiser votre apprentissage du Coran.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={cn(
                  "neu-card p-6 sm:p-8 relative transition-all duration-500 hover:scale-[1.02] hover:shadow-xl group",
                  feature.featured && "md:col-span-2 lg:col-span-2",
                  getGradientClass(feature.gradient),
                  "border",
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                )}
                style={{ transitionDelay: `${index * 75}ms` } as React.CSSProperties}
              >
                {/* Decorative gradient overlay on hover */}
                <div className={cn(
                  "absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
                  feature.gradient === 'primary' && "bg-gradient-to-br from-primary/5 to-transparent",
                  feature.gradient === 'gold' && "bg-gradient-to-br from-gold/5 to-transparent"
                )} />

                <div className="relative z-10">
                  {/* Icon */}
                  <div className={cn(
                    "w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
                    getIconBgClass(feature.gradient)
                  )}>
                    <Icon className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>

                  {/* Content */}
                  <div>
                    <h3 className={cn(
                      "text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 transition-colors",
                      feature.gradient === 'primary' && "text-primary dark:text-primary group-hover:text-primary/90",
                      feature.gradient === 'gold' && "gradient-gold-text",
                      feature.gradient === 'none' && "text-foreground group-hover:text-primary"
                    )}>
                      {feature.title}
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  {/* Decorative element */}
                  <div className={cn(
                    "absolute top-4 right-4 w-20 h-20 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20",
                    feature.gradient === 'primary' && "bg-primary",
                    feature.gradient === 'gold' && "bg-gold",
                    feature.gradient === 'none' && "bg-primary"
                  )} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;