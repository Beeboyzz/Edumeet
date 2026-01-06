import { ArrowRight, CalendarCheck, Video, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen gradient-hero overflow-hidden pt-24 pb-16">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-8 animate-fade-in">
            <span className="w-2 h-2 bg-secondary rounded-full animate-pulse" />
            Réunions parents-professeurs simplifiées
          </div>

          {/* Main headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-6 animate-slide-up">
            Organisez vos{" "}
            <span className="text-gradient">rendez-vous scolaires</span>{" "}
            en toute simplicité
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            Une plateforme intuitive pour réserver des créneaux avec les professeurs. 
            Lien visio unique, rappels automatiques, zéro stress.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Link to="/booking">
              <Button variant="hero" size="xl">
                Réserver un RDV
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="hero-outline" size="xl">
                Espace professeur
              </Button>
            </Link>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-card border border-border/50">
              <CalendarCheck className="w-4 h-4 text-secondary" />
              <span className="text-sm font-medium">Créneaux de 7 à 10 min</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-card border border-border/50">
              <Video className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Visio intégrée</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-card border border-border/50">
              <Clock className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium">Rappels automatiques</span>
            </div>
          </div>
        </div>

        {/* Hero Image/Preview */}
        <div className="mt-16 max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50 bg-card">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border/50">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-destructive/60" />
                <div className="w-3 h-3 rounded-full bg-warning/60" />
                <div className="w-3 h-3 rounded-full bg-success/60" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="px-4 py-1 bg-background rounded-md text-xs text-muted-foreground">
                  edumeet.fr/booking
                </div>
              </div>
            </div>
            
            {/* Mock calendar interface */}
            <div className="p-6 md:p-8">
              <div className="grid md:grid-cols-3 gap-6">
                {/* Teacher selection */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-sm text-muted-foreground">1. Choisir un professeur</h3>
                  <div className="space-y-2">
                    {["M. Martin - Mathématiques", "Mme Dubois - Français", "M. Bernard - Histoire"].map((teacher, i) => (
                      <div 
                        key={i}
                        className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
                          i === 0 
                            ? "border-primary bg-primary/5" 
                            : "border-border hover:border-primary/30"
                        }`}
                      >
                        <p className="font-medium text-sm">{teacher}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Calendar */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-sm text-muted-foreground">2. Choisir une date</h3>
                  <div className="p-4 bg-muted/30 rounded-xl">
                    <div className="text-center mb-4">
                      <span className="font-semibold">Janvier 2026</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                      {["L", "M", "M", "J", "V", "S", "D"].map((day, i) => (
                        <div key={i} className="py-1 text-muted-foreground font-medium">{day}</div>
                      ))}
                      {Array.from({ length: 31 }, (_, i) => (
                        <div 
                          key={i}
                          className={`py-1.5 rounded-md cursor-pointer transition-all ${
                            i === 14 
                              ? "bg-primary text-primary-foreground font-medium" 
                              : i >= 12 && i <= 16
                                ? "bg-secondary/20 text-secondary hover:bg-secondary/30"
                                : "hover:bg-muted"
                          }`}
                        >
                          {i + 1}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Time slots */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-sm text-muted-foreground">3. Choisir un créneau</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {["18:00", "18:10", "18:20", "18:30", "18:40", "18:50"].map((time, i) => (
                      <button 
                        key={i}
                        className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
                          i === 2 
                            ? "bg-primary text-primary-foreground" 
                            : i === 1 || i === 4
                              ? "bg-muted text-muted-foreground cursor-not-allowed"
                              : "border-2 border-secondary bg-secondary/5 text-secondary hover:bg-secondary hover:text-secondary-foreground"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                  <Button variant="hero" className="w-full mt-4">
                    Confirmer le RDV
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
