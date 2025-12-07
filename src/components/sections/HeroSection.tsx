import { Button } from "@/components/ui/button";
import { Play, Users, BookOpen, Award } from "lucide-react";

const HeroSection = () => {
  const stats = [
    { icon: Users, value: "5,000+", label: "Étudiants" },
    { icon: BookOpen, value: "120+", label: "Leçons" },
    { icon: Award, value: "50+", label: "Professeurs" },
  ];

  return (
    <section id="accueil" className="relative min-h-screen pt-20 hero-gradient islamic-pattern overflow-hidden">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="text-center lg:text-left animate-fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse-soft" />
              Plateforme d'apprentissage en ligne
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Apprenez le{" "}
              <span className="gradient-text">Saint Coran</span>{" "}
              avec des experts
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 mb-8">
              Une plateforme moderne pour étudier le Coran, avec des cours structurés, 
              un suivi de progression et des enseignants qualifiés.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-12">
              <Button size="lg" className="neu-button text-base px-8 py-6">
                Commencer gratuitement
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="group text-base px-8 py-6 bg-card hover:bg-accent"
              >
                <Play className="w-5 h-5 mr-2 group-hover:text-primary transition-colors" />
                Voir la démo
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-8">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl neu-inset flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold text-xl text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative flex justify-center lg:justify-end animate-fade-in">
            {/* Main Card */}
            <div className="relative w-full max-w-md">
              {/* Decorative Elements */}
              <div className="absolute -top-6 -left-6 w-24 h-24 rounded-2xl bg-primary/10 animate-float" />
              <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-gold/10 animate-float" style={{ animationDelay: "2s" }} />
              
              {/* Main Visual Card */}
              <div className="neu-card p-8 relative z-10">
                {/* Arabic Verse */}
                <div className="text-center mb-6">
                  <p className="font-arabic text-3xl md:text-4xl text-primary leading-relaxed mb-4" dir="rtl">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                  <p className="text-sm text-muted-foreground italic">
                    "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux"
                  </p>
                </div>

                {/* Progress Preview */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Votre progression</span>
                    <span className="font-semibold text-primary">45%</span>
                  </div>
                  <div className="h-3 rounded-full neu-inset overflow-hidden">
                    <div 
                      className="h-full rounded-full"
                      style={{ 
                        width: "45%",
                        background: "var(--gradient-primary)"
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <BookOpen className="w-4 h-4" />
                    <span>Sourate Al-Baqara • Leçon 12</span>
                  </div>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -top-4 right-4 z-20 neu-card px-4 py-2 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center">
                  <Award className="w-4 h-4 text-gold" />
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-foreground">Certifié</div>
                  <div className="text-muted-foreground">Al-Azhar</div>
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

export default HeroSection;