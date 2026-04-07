import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, BookOpen, LogOut, Settings, LayoutDashboard, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";
import { useCurrentUser, isAuthenticated } from "@/hooks/useCurrentUser";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/config/routes";
import { UserAvatar } from "@/components/shared/components/UserAvatar";
import { NotificationBell } from "@/components/notifications/NotificationBell";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const currentUser = useCurrentUser();
  const { logout } = useAuth();
  const authenticated = isAuthenticated();
  const isHomePage = location.pathname === "/";

  const navLinks = [
    { label: "Cours", href: "/courses" },
  ];

  const getDashboardRoute = () => {
    return ROUTES.STUDENT_DASHBOARD;
  };

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
  };

  return (
    <>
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
              {authenticated && currentUser && <NotificationBell />}
              {authenticated && currentUser ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <UserAvatar
                        src={currentUser.avatar}
                        name={`${currentUser.firstName} ${currentUser.lastName}`}
                        size="sm"
                      />
                      <span className="hidden xl:inline">{currentUser.firstName}</span>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">
                          {currentUser.firstName} {currentUser.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to={getDashboardRoute()} className="cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Tableau de bord
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={ROUTES.STUDENT_SETTINGS} className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        Paramètres du compte
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">
                      Connexion
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" className="neu-button px-5">
                      S'inscrire
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile & Tablet Theme Toggle & Menu */}
            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-foreground hover:bg-accent rounded-lg transition-colors"
                aria-label="Toggle menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay - Outside header, full viewport */}
      {isMenuOpen && (
        <button
          type="button"
          className="lg:hidden fixed inset-0 z-[9998] bg-foreground/60 backdrop-blur-md transition-opacity duration-300 opacity-100"
          onClick={() => setIsMenuOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setIsMenuOpen(false);
            }
          }}
          aria-label="Fermer le menu"
        />
      )}

      {/* Mobile Menu Panel - Outside header, full viewport */}
      <div
        className={cn(
          "lg:hidden fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] z-[9999] bg-card shadow-2xl border-l border-border transform transition-transform duration-300 ease-out",
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header with logo and close */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Link to="/" className="flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif font-bold text-foreground">Al-Quran</span>
            </Link>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="p-2 text-foreground hover:bg-accent rounded-lg transition-colors"
              aria-label="Fermer le menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation links */}
          <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
            {navLinks.map((link) => {
              if (link.href.startsWith("/") && !link.href.includes("#")) {
                return (
                  <Link
                    key={link.label}
                    to={link.href}
                    className={cn(
                      "px-4 py-3 text-base font-medium rounded-lg transition-colors",
                      link.href === location.pathname
                        ? "text-primary bg-primary/10"
                        : "text-foreground hover:text-primary hover:bg-accent"
                    )}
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
                  className="px-4 py-3 text-base font-medium text-foreground hover:text-primary hover:bg-accent rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* CTA Buttons */}
          <div className="p-4 border-t border-border flex flex-col gap-3">
            {authenticated && currentUser ? (
              <>
                <div className="px-4 py-2 border-b border-border mb-2">
                  <p className="text-sm font-medium">{currentUser.firstName} {currentUser.lastName}</p>
                  <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                </div>
                <Link to={getDashboardRoute()} onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <LayoutDashboard className="w-4 h-4" />
                    Tableau de bord
                  </Button>
                </Link>
                <Link to={ROUTES.STUDENT_SETTINGS} onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Settings className="w-4 h-4" />
                    Paramètres
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                  onClick={handleLogout}
                  type="button"
                >
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button variant="outline" className="w-full">
                    Connexion
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="w-full">
                  <Button className="w-full neu-button">
                    S'inscrire
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
