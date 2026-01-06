import { CalendarCheck, Video, Mail, Shield, Zap, Users } from "lucide-react";


const features = [
  {
    icon: CalendarCheck,
    title: "Réservation intuitive",
    description:
      "Parcours de réservation fluide inspiré des meilleures pratiques. Les parents trouvent et réservent un créneau en moins d'une minute.",
    color: "primary",
  },
  {
    icon: Video,
    title: "Visio automatique",
    description:
      "Chaque RDV génère un lien visio unique. Plus besoin de gérer manuellement les salles virtuelles ou d'expulser les participants.",
    color: "secondary",
  },
  {
    icon: Mail,
    title: "Emails automatiques",
    description:
      "Confirmation, rappels 24h et 30min avant, fichier calendrier ICS en pièce jointe. Tout est automatisé.",
    color: "accent",
  },
  {
    icon: Shield,
    title: "Anti double-booking",
    description:
      "Système de réservation atomique : impossible que deux parents réservent le même créneau en même temps.",
    color: "info",
  },
  {
    icon: Zap,
    title: "Haute performance",
    description:
      "Architecture conçue pour supporter des centaines de connexions simultanées lors des pics de réservation.",
    color: "warning",
  },
  {
    icon: Users,
    title: "Multi-rôles",
    description:
      "Interfaces dédiées pour les parents, professeurs et administrateurs avec les fonctionnalités adaptées à chacun.",
    color: "success",
  },
] as const;

// Tailwind ne génère pas de CSS pour `bg-${...}` / `text-${...}` => mapping statique
const featureColorClasses: Record<
  (typeof features)[number]["color"],
  { bg: string; text: string }
> = {
  primary: { bg: "bg-primary/10", text: "text-primary" },
  secondary: { bg: "bg-secondary/10", text: "text-secondary" },
  accent: { bg: "bg-accent/10", text: "text-accent" },
  info: { bg: "bg-info/10", text: "text-info" },
  warning: { bg: "bg-warning/10", text: "text-warning" },
  success: { bg: "bg-success/10", text: "text-success" },
};

const FeaturesSection = () => {
  return (
    <section className="py-24 bg-card relative">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            Fonctionnalités
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Tout ce qu'il faut pour des réunions réussies
          </h2>
          <p className="text-lg text-muted-foreground">
            Une plateforme complète pensée pour simplifier l'organisation des rendez-vous parents-professeurs
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const colors = featureColorClasses[feature.color];

            return (
              <div
                key={index}
                className="group p-6 bg-background rounded-2xl border border-border/50 shadow-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colors.bg}`}
                >
                  <Icon className={`w-6 h-6 ${colors.text}`} />
                </div>

                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Stats row */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: "7-10", label: "minutes par RDV" },
            { value: "< 1min", label: "pour réserver" },
            { value: "100%", label: "automatisé" },
            { value: "0", label: "double réservation" },
          ].map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-display font-bold mb-1 leading-none">
                <span className="text-gradient inline-block">{stat.value}</span>
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
