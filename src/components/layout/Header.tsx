import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  const navLinks = [
    { label: "Accueil", href: isHomePage ? "#accueil" : "/" },
    { label: "Cours", href: "/courses" },
    { label: "Fonctionnalités", href: isHomePage ? "#fonctionnalites" : "/#fonctionnalites" },
    { label: "Tarifs", href: isHomePage ? "#tarifs" : "/#tarifs" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg text-foreground leading-tight">
                Al-Quran
              </span>
              <span className="text-xs text-muted-foreground -mt-1">Academy</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isExternal = link.href.startsWith("#") || link.href.includes("#");
              const isActive = link.href === location.pathname;
              
              if (link.href.startsWith("/") && !link.href.includes("#")) {
                return (
                  <Link
                    key={link.label}
                    to={link.href}
                    className={cn(
                      "text-sm font-medium transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-primary after:transition-all hover:after:w-full",
                      isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              }
              
              return (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-primary after:transition-all hover:after:w-full"
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <Link to="/auth">
              <Button variant="ghost" size="sm">
                Connexion
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" className="neu-button px-5">
                S'inscrire
              </Button>
            </Link>
          </div>

          {/* Mobile & Tablet Theme Toggle & Menu */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-foreground"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden absolute left-0 right-0 top-full bg-card/95 backdrop-blur-lg border-b border-border shadow-lg animate-in slide-in-from-top-2 fade-in duration-200">
            <nav className="container mx-auto px-6 sm:px-8 py-4 flex flex-col gap-1">
              {navLinks.map((link, index) => {
                const style = { animationDelay: `${index * 50}ms` };
                if (link.href.startsWith("/") && !link.href.includes("#")) {
                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={cn(
                        "px-4 py-3 text-sm font-medium hover:bg-accent rounded-lg transition-colors animate-in fade-in slide-in-from-left-2",
                        link.href === location.pathname ? "text-primary bg-accent/50" : "text-muted-foreground hover:text-primary"
                      )}
                      style={style}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  );
                }
                
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-accent rounded-lg transition-colors animate-in fade-in slide-in-from-left-2"
                    style={style}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                );
              })}
              <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-border animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: '200ms' }}>
                <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Connexion
                  </Button>
                </Link>
                <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                  <Button size="sm" className="w-full neu-button">
                    S'inscrire
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;