import { Button } from "@/components/ui/button";
import { Play, ArrowRight, Sparkles } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/components/AnimatedCounter";
import { useScrollAnimation } from "@/components/shared/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const HeroSection = () => {
  const { ref: heroRef, isVisible } = useScrollAnimation();

  return (
    <section 
      id="accueil" 
      className="relative min-h-screen pt-16 md:pt-20 overflow-hidden"
    >
      {/* Animated Background */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 islamic-pattern" />
      
      {/* Floating Orbs - Hidden on mobile for performance */}
      <div className="hidden sm:block absolute top-1/4 left-1/4 w-64 md:w-96 h-64 md:h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
      <div className="hidden sm:block absolute bottom-1/4 right-1/4 w-48 md:w-80 h-48 md:h-80 bg-gold/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      
      <div className="container mx-auto px-6 sm:px-8 lg:px-12 py-8 sm:py-12 md:py-24 relative z-10">
        <div 
          ref={heroRef}
          className={cn(
            "max-w-5xl mx-auto text-center transition-all duration-1000",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          )}
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full bg-card/80 backdrop-blur-sm border border-border/50 text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-lg">
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-gold" />
            <span className="text-muted-foreground">Plateforme #1 d'apprentissage coranique</span>
            <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              Nouveau
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 sm:mb-6">
            Apprenez le{" "}
            <span className="relative inline-block">
              <span className="gradient-text">Saint Coran</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                <path d="M2 10C50 4 100 2 150 6C200 10 250 8 298 4" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" className="animate-pulse-soft" />
              </svg>
            </span>
            <br />
            avec des experts certifiés
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-6 sm:mb-10 leading-relaxed px-2">
            Rejoignez plus de <span className="font-semibold text-foreground">5 000 étudiants</span> qui apprennent 
            avec notre méthode interactive, des cours structurés et un suivi personnalisé.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-8 sm:mb-16 px-4 sm:px-0">
            <Button size="lg" className="neu-button text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6 group">
              Commencer gratuitement
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-sm sm:text-base px-6 sm:px-8 py-5 sm:py-6 bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card group"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 mr-2 group-hover:scale-110 transition-transform" />
              Voir la démo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-4 sm:gap-8 md:gap-16">
            <StatItem value={5000} suffix="+" label="Étudiants actifs" />
            <StatItem value={120} suffix="+" label="Leçons disponibles" />
            <StatItem value={98} suffix="%" label="Taux de satisfaction" />
            <StatItem value={50} suffix="+" label="Professeurs certifiés" />
          </div>
        </div>

        {/* Hero Visual Card */}
        <div className="mt-8 sm:mt-16 max-w-4xl mx-auto">
          <div className="neu-card p-1.5 sm:p-2 md:p-3">
            <div className="bg-card rounded-lg overflow-hidden border border-border/50">
              {/* Mock Dashboard Preview */}
              <div className="p-4 sm:p-6 md:p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-4 sm:mb-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="font-arabic text-primary text-base sm:text-lg">ق</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm sm:text-base">Sourate Al-Fatiha</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">Leçon 1 sur 7</p>
                    </div>
                  </div>
                  <div className="px-2 sm:px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs sm:text-sm font-medium">
                    En cours
                  </div>
                </div>

                {/* Arabic Text */}
                <div className="text-center py-4 sm:py-8 px-2 sm:px-4 rounded-xl neu-inset mb-4 sm:mb-6">
                  <p className="font-arabic text-xl sm:text-3xl md:text-4xl text-primary leading-loose" dir="rtl">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                  <p className="text-muted-foreground mt-2 sm:mt-4 italic text-xs sm:text-base">
                    "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux"
                  </p>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progression du cours</span>
                    <span className="font-semibold text-primary">14%</span>
                  </div>
                  <div className="h-3 rounded-full neu-inset overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: '14%', background: 'var(--gradient-primary)' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave Separator */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path 
            d="M0 50L48 45.8C96 41.7 192 33.3 288 35.3C384 37.3 480 49.7 576 54.2C672 58.7 768 55.3 864 49.2C960 43 1056 34 1152 33.5C1248 33 1344 41 1392 45L1440 49V100H1392C1344 100 1248 100 1152 100C1056 100 960 100 864 100C768 100 672 100 576 100C480 100 384 100 288 100C192 100 96 100 48 100H0V50Z" 
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
};

function StatItem({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
      <div className="text-xs sm:text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

export default HeroSection;