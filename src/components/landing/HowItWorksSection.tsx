import { Check } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "L'établissement crée une campagne",
    description: "L'administrateur configure les dates, la durée des créneaux et ouvre les réservations.",
    role: "Admin",
    roleColor: "destructive",
  },
  {
    number: "02", 
    title: "Les professeurs définissent leurs disponibilités",
    description: "Chaque professeur indique ses plages horaires disponibles et ses éventuelles pauses.",
    role: "Professeur",
    roleColor: "primary",
  },
  {
    number: "03",
    title: "Les parents reçoivent une invitation",
    description: "Un email avec un lien magique pour accéder directement à la plateforme de réservation.",
    role: "Parent",
    roleColor: "secondary",
  },
  {
    number: "04",
    title: "Réservation en quelques clics",
    description: "Le parent choisit le professeur, la date et le créneau. La confirmation est immédiate.",
    role: "Parent",
    roleColor: "secondary",
  },
  {
    number: "05",
    title: "Confirmation avec lien visio",
    description: "Un email de confirmation avec le lien unique de visioconférence et le fichier calendrier.",
    role: "Automatique",
    roleColor: "success",
  },
  {
    number: "06",
    title: "Jour J : un clic pour rejoindre",
    description: "Rappel automatique puis connexion directe à la visio. Chaque RDV a son propre lien.",
    role: "Parent & Prof",
    roleColor: "info",
  },
];

const HowItWorksSection = () => {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border/50" />
      
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-secondary/10 text-secondary rounded-full text-sm font-medium mb-4">
            Comment ça marche
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            Un processus simple et fluide
          </h2>
          <p className="text-lg text-muted-foreground">
            De la création de la campagne au jour du rendez-vous, tout est automatisé
          </p>
        </div>

        {/* Timeline */}
        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <div 
              key={index}
              className={`relative flex items-start gap-8 mb-12 last:mb-0 ${
                index % 2 === 0 ? "" : "flex-row-reverse text-right"
              }`}
            >
              {/* Content */}
              <div className={`flex-1 ${index % 2 === 0 ? "pr-8" : "pl-8"}`}>
                <div className={`bg-card p-6 rounded-2xl shadow-card border border-border/50 ${
                  index % 2 === 0 ? "" : "ml-auto"
                } max-w-md`}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-4xl font-display font-bold text-muted-foreground/30">
                      {step.number}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium bg-${step.roleColor}/10 text-${step.roleColor}`}>
                      {step.role}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Center dot */}
              <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-md z-10" />

              {/* Spacer for other side */}
              <div className="flex-1" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
