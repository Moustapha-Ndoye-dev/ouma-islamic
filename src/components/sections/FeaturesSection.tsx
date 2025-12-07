import { 
  GraduationCap, 
  Video, 
  BarChart3, 
  Users, 
  Headphones, 
  Shield,
  CheckCircle2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  benefits: string[];
}

const features: Feature[] = [
  {
    icon: GraduationCap,
    title: "Professeurs Certifiés",
    description: "Apprenez avec des enseignants diplômés d'Al-Azhar et d'autres institutions prestigieuses.",
    benefits: ["Ijaza authentique", "Expertise reconnue", "Pédagogie adaptée"],
  },
  {
    icon: Video,
    title: "Cours Multimédia",
    description: "Accédez à des vidéos HD, des audios de récitation et des supports textuels complets.",
    benefits: ["Vidéos explicatives", "Récitations audio", "Transcriptions"],
  },
  {
    icon: BarChart3,
    title: "Suivi de Progression",
    description: "Visualisez votre avancement avec des tableaux de bord détaillés et personnalisés.",
    benefits: ["Statistiques détaillées", "Objectifs personnalisés", "Historique complet"],
  },
  {
    icon: Users,
    title: "Communauté Active",
    description: "Rejoignez une communauté d'apprenants motivés et échangez avec vos pairs.",
    benefits: ["Forums de discussion", "Groupes d'étude", "Événements en ligne"],
  },
  {
    icon: Headphones,
    title: "Support Pédagogique",
    description: "Bénéficiez d'un accompagnement personnalisé tout au long de votre parcours.",
    benefits: ["Assistance 7j/7", "Sessions de Q&A", "Feedback personnalisé"],
  },
  {
    icon: Shield,
    title: "Plateforme Sécurisée",
    description: "Vos données sont protégées avec les meilleurs standards de sécurité.",
    benefits: ["Données cryptées", "Respect vie privée", "Connexion sécurisée"],
  },
];

const FeaturesSection = () => {
  return (
    <section id="fonctionnalites" className="py-20 md:py-28 hero-gradient islamic-pattern">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-1.5 text-sm bg-card">
            Fonctionnalités
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Tout ce dont vous avez besoin pour{" "}
            <span className="gradient-gold-text">réussir</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Notre plateforme offre tous les outils nécessaires pour un apprentissage 
            efficace et agréable du Coran.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="neu-card p-6 lg:p-8 group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-xl mb-6 flex items-center justify-center transition-all duration-300" 
                style={{ background: "var(--gradient-primary)" }}>
                <feature.icon className="w-7 h-7 text-primary-foreground" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted-foreground mb-5">
                {feature.description}
              </p>

              {/* Benefits */}
              <ul className="space-y-2">
                {feature.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;