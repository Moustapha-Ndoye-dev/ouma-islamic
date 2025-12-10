import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/shared/hooks/useScrollAnimation";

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
      "Téléchargement des audios",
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
    <section id="tarifs" className="py-20 lg:py-28 hero-gradient relative overflow-hidden">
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
            Tarifs
          </Badge>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Un plan pour chaque <span className="gradient-gold-text">objectif</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Commencez gratuitement et évoluez selon vos besoins. Annulez à tout moment.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={cn(
                "neu-card p-6 lg:p-8 relative transition-all duration-700",
                plan.popular && "ring-2 ring-primary scale-105 z-10",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              )}
              style={{ transitionDelay: `${index * 100}ms` } as React.CSSProperties}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1 shadow-lg">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Plus populaire
                  </Badge>
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button 
                className={cn(
                  "w-full",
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
        <p className="text-center text-sm text-muted-foreground mt-12">
          ✨ Garantie satisfait ou remboursé pendant 30 jours • Aucun engagement
        </p>
      </div>
    </section>
  );
};

export default PricingSection;