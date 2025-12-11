/**
 * Reusable Authentication Promotional Section
 * Used in Login and Register pages
 */

import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, CheckCircle2 } from "lucide-react";
import { APP_CONFIG, FEATURES } from "@/config/constants";
import { ROUTES } from "@/config/routes";
import type { BaseComponentProps } from "@/types";

interface AuthPromoSectionProps extends BaseComponentProps {
  showBackButton?: boolean;
}

export const AuthPromoSection = ({ showBackButton = true }: AuthPromoSectionProps) => {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
      {/* Same background as Hero Section */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 islamic-pattern opacity-20" />
      
      {/* Floating Orbs */}
      <div className="hidden sm:block absolute top-1/4 left-1/4 w-64 md:w-96 h-64 md:h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="hidden sm:block absolute bottom-1/4 right-1/4 w-48 md:w-80 h-48 md:h-80 bg-gold/10 rounded-full blur-3xl" style={{ animationDelay: '3s' }} />
      
      {/* Back to Home Link */}
      {showBackButton && (
        <Link
          to={ROUTES.HOME}
          className="absolute top-6 left-6 z-50 flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="hidden sm:inline">Retour à l'accueil</span>
        </Link>
      )}
      
      {/* Content */}
      <div className="relative z-10 flex flex-col justify-start items-start w-full p-12 xl:p-16 pt-20 xl:pt-24">
        <div className="max-w-lg">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-xl">{APP_CONFIG.SHORT_NAME}</h2>
              <p className="text-xs text-muted-foreground">{APP_CONFIG.TAGLINE}</p>
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl xl:text-4xl font-serif font-bold mb-4 leading-tight text-foreground">
            Commencez votre voyage{" "}
            <span className="relative inline-block">
              <span className="gradient-text">spirituel</span>
            </span>{" "}
            aujourd'hui
          </h1>

          <p className="text-base xl:text-lg text-muted-foreground mb-8 leading-relaxed">
            Rejoignez plus de <span className="font-semibold text-foreground">5 000 étudiants</span> qui apprennent le Coran avec des professeurs certifiés.
          </p>
          
          {/* Features List */}
          <div className="space-y-3">
            {FEATURES.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 group"
              >
                <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-sm xl:text-base text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

