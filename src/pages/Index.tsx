import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/features/landing/components/HeroSection";
import CoursesShowcase from "@/features/landing/components/CoursesShowcase";
import FeaturesGrid from "@/features/landing/components/FeaturesGrid";
import TestimonialsSection from "@/features/landing/components/TestimonialsSection";
import PricingSection from "@/features/landing/components/PricingSection";
import CTASection from "@/features/landing/components/CTASection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <CoursesShowcase />
        <FeaturesGrid />
        <TestimonialsSection />
        <PricingSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;