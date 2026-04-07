import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const CTASection = () => {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();

  const benefits = [
    "Inscription simple et rapide",
    "Accès immédiat aux cours",
    "Apprentissage à votre rythme",
  ];

  return (
    <section className="py-12 sm:py-20 lg:py-28 relative overflow-hidden">
      {/* Background Gradient */}
      <div 
        className="absolute inset-0"
        style={{ background: "var(--gradient-primary)" }}
      />
      
      {/* Pattern Overlay */}
      <div className="absolute inset-0 islamic-pattern opacity-20" />
      
      {/* Floating Elements - Hidden on mobile */}
      <div className="hidden sm:block absolute top-1/4 left-10 w-32 h-32 rounded-full bg-primary-foreground/10 blur-2xl animate-float" />
      <div className="hidden sm:block absolute bottom-1/4 right-10 w-40 h-40 rounded-full bg-primary-foreground/10 blur-2xl animate-float" style={{ animationDelay: '2s' }} />
      
      {/* Content */}
      <div 
        ref={ref}
        className={cn(
          "container mx-auto px-6 sm:px-8 lg:px-12 relative z-10 transition-all duration-1000",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        )}
      >
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary-foreground/20 text-primary-foreground text-xs sm:text-sm font-medium mb-6 sm:mb-8 backdrop-blur-sm">
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
            Commencez votre voyage spirituel
          </div>

          {/* Headline */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4 sm:mb-6 leading-tight px-2">
            Rejoignez des milliers d'apprenants et transformez votre relation avec le Coran
          </h2>

          {/* Subheadline */}
          <p className="text-base sm:text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-6 sm:mb-10 px-2">
            Que vous débutiez ou souhaitiez perfectionner votre récitation, 
            notre plateforme s'adapte à votre niveau et vos objectifs.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-6 sm:mb-10 px-4 sm:px-0">
            <Button 
              size="lg" 
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6 shadow-xl group"
            >
              Créer mon compte
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6"
            >
              Découvrir les cours
            </Button>
          </div>

          {/* Benefits */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-6 text-primary-foreground/90 text-xs sm:text-sm">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;