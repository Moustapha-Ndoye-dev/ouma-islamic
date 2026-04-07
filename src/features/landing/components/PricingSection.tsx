import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  cta: string;
}

const plans: PricingPlan[] = [
  {
    name: "Gratuit",
    price: "Gratuit",
    period: "pour toujours",
    description: "Parfait pour découvrir la plateforme",
    features: [
      "Accès à 5 leçons gratuites",
      "1 cours d'initiation complet",
      "Suivi de progression basique",
      "Accès communauté",
    ],
    cta: "Commencer gratuitement",
  },
  {
    name: "Standard",
    price: "12 500 FCFA",
    period: "/mois",
    description: "Pour un apprentissage régulier",
    features: [
      "Accès à tous les cours",
      "Suivi de progression avancé",
      "Téléchargement des supports",
      "Support par email",
      "Certificats de réussite",
    ],
    popular: true,
    cta: "Essai gratuit 7 jours",
  },
  {
    name: "Premium",
    price: "25 500 FCFA",
    period: "/mois",
    description: "Accompagnement personnalisé",
    features: [
      "Tout du plan Standard",
      "Sessions 1-à-1 avec professeur",
      "Plan d'étude personnalisé",
      "Support prioritaire 24/7",
      "Accès anticipé aux nouveautés",
      "Sessions de groupe hebdomadaires",
    ],
    cta: "Contacter un conseiller",
  },
];

const PricingSection = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  return (
    <section id="tarifs" className="py-12 sm:py-20 lg:py-28 hero-gradient relative overflow-hidden">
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
            Tarifs
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Un plan pour chaque <span className="gradient-gold-text">objectif</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground px-2">
            Commencez gratuitement et évoluez selon vos besoins. Annulez à tout moment.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={cn(
                "neu-card p-4 sm:p-6 lg:p-8 relative transition-all duration-700",
                plan.popular && "ring-2 ring-primary sm:scale-105 z-10 order-first sm:order-none",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              )}
              style={{ transitionDelay: `${index * 100}ms` } as React.CSSProperties}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 sm:px-4 py-1 shadow-lg text-xs sm:text-sm">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Plus populaire
                  </Badge>
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-4 sm:mb-6 pt-2 sm:pt-0">
                <h3 className="text-lg sm:text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-3xl sm:text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2">{plan.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 sm:gap-3">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-primary" />
                    </div>
                    <span className="text-xs sm:text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button 
                className={cn(
                  "w-full text-sm sm:text-base",
                  plan.popular ? "neu-button" : ""
                )}
                variant={plan.popular ? "default" : "outline"}
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        {/* Guarantee */}
        <p className="text-center text-xs sm:text-sm text-muted-foreground mt-8 sm:mt-12 px-4">
          ✨ Garantie satisfait ou remboursé pendant 30 jours • Aucun engagement
        </p>
      </div>
    </section>
  );
};

export default PricingSection;