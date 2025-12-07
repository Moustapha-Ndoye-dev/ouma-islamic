import { GraduationCap, BookMarked, Settings, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Role {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  color: "primary" | "gold" | "secondary";
}

const roles: Role[] = [
  {
    icon: GraduationCap,
    title: "Étudiant",
    subtitle: "Apprenez à votre rythme",
    description: "Accédez à tous les cours, suivez votre progression et obtenez des certifications.",
    features: [
      "Accès illimité aux cours",
      "Suivi de progression détaillé",
      "Certificats de réussite",
      "Support pédagogique",
    ],
    color: "primary",
  },
  {
    icon: BookMarked,
    title: "Professeur",
    subtitle: "Partagez votre savoir",
    description: "Créez et gérez vos cours, suivez les progrès de vos étudiants.",
    features: [
      "Création de cours illimitée",
      "Gestion des modules et leçons",
      "Statistiques des étudiants",
      "Upload multimédia",
    ],
    color: "gold",
  },
  {
    icon: Settings,
    title: "Administrateur",
    subtitle: "Gérez la plateforme",
    description: "Supervisez l'ensemble de la plateforme et gérez les utilisateurs.",
    features: [
      "Tableau de bord complet",
      "Gestion des utilisateurs",
      "Modération du contenu",
      "Analytics avancées",
    ],
    color: "secondary",
  },
];

const getColorStyles = (color: Role["color"]) => {
  switch (color) {
    case "primary":
      return {
        icon: "bg-primary text-primary-foreground",
        badge: "bg-accent text-accent-foreground",
      };
    case "gold":
      return {
        icon: "bg-gold text-gold-foreground",
        badge: "bg-gold/10 text-gold-foreground dark:text-gold",
      };
    case "secondary":
      return {
        icon: "bg-secondary text-secondary-foreground",
        badge: "bg-secondary/20 text-secondary-foreground",
      };
  }
};

const RolesSection = () => {
  return (
    <section id="apropos" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-4">
            Espaces dédiés
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Une expérience adaptée à{" "}
            <span className="gradient-text">chaque rôle</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Que vous soyez étudiant, professeur ou administrateur, 
            notre plateforme s'adapte à vos besoins spécifiques.
          </p>
        </div>

        {/* Roles Cards */}
        <div className="grid lg:grid-cols-3 gap-8">
          {roles.map((role, index) => {
            const styles = getColorStyles(role.color);
            return (
              <div
                key={role.title}
                className="neu-card p-8 flex flex-col group"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Header */}
                <div className="flex items-start gap-4 mb-6">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${styles.icon}`}>
                    <role.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold group-hover:text-primary transition-colors">
                      {role.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{role.subtitle}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-muted-foreground mb-6">
                  {role.description}
                </p>

                {/* Features */}
                <ul className="space-y-3 mb-8 flex-grow">
                  {role.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${styles.badge}`}>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button 
                  variant="outline" 
                  className="w-full group/btn hover:bg-accent"
                >
                  En savoir plus
                  <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RolesSection;