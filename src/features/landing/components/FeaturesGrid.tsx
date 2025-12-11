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
import { BentoGrid, BentoCard } from "@/components/shared/components/BentoGrid";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: GraduationCap,
    title: "Professeurs Certifiés Al-Azhar",
    description: "Apprenez avec des enseignants diplômés des meilleures institutions islamiques mondiales.",
    colSpan: 2 as const,
    gradient: 'primary' as const,
  },
  {
    icon: Video,
    title: "Cours HD",
    description: "Vidéos, audios et supports textuels de haute qualité.",
    colSpan: 1 as const,
    gradient: 'none' as const,
  },
  {
    icon: BarChart3,
    title: "Suivi Intelligent",
    description: "Visualisez votre progression avec des analytics détaillés.",
    colSpan: 1 as const,
    gradient: 'none' as const,
  },
  {
    icon: Users,
    title: "Communauté Active",
    description: "Rejoignez des milliers d'apprenants motivés du monde entier.",
    colSpan: 1 as const,
    gradient: 'gold' as const,
  },
  {
    icon: Headphones,
    title: "Support 24/7",
    description: "Assistance pédagogique disponible à tout moment.",
    colSpan: 1 as const,
    gradient: 'none' as const,
  },
  {
    icon: Shield,
    title: "Sécurité & Confidentialité",
    description: "Vos données sont protégées selon les standards les plus stricts.",
    colSpan: 1 as const,
    gradient: 'none' as const,
  },
  {
    icon: Zap,
    title: "Apprentissage Adaptatif",
    description: "Notre plateforme s'adapte à votre rythme et vos objectifs personnels.",
    colSpan: 1 as const,
    gradient: 'accent' as const,
  },
  {
    icon: Globe,
    title: "Accessible Partout",
    description: "Étudiez depuis n'importe où, sur tous vos appareils.",
    colSpan: 1 as const,
    gradient: 'none' as const,
  },
];

const FeaturesGrid = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="fonctionnalites" className="py-12 sm:py-20 lg:py-28 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 islamic-pattern opacity-30" />
      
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
            Fonctionnalités
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Tout ce qu'il faut pour{" "}
            <span className="gradient-gold-text">exceller</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground px-2">
            Une plateforme complète conçue pour maximiser votre apprentissage du Coran.
          </p>
        </div>

        {/* Bento Grid */}
        <BentoGrid>
          {features.map((feature, index) => (
            <BentoCard 
              key={feature.title} 
              colSpan={feature.colSpan}
              gradient={feature.gradient}
              className={cn(
                "transition-all duration-500",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              )}
              style={{ transitionDelay: `${index * 100}ms` } as React.CSSProperties}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div 
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold mb-1 sm:mb-2 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </BentoCard>
          ))}
        </BentoGrid>
      </div>
    </section>
  );
};

export default FeaturesGrid;