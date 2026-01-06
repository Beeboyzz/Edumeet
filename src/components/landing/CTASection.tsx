import { ArrowRight, Calendar, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-24 bg-card relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }} />
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="max-w-4xl mx-auto">
          <div className="gradient-primary rounded-3xl p-8 md:p-12 lg:p-16 text-center shadow-2xl shadow-primary/20">
            {/* Icon */}
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/20 flex items-center justify-center">
              <Calendar className="w-8 h-8 text-white" />
            </div>

            {/* Headline */}
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Prêt à simplifier vos réunions ?
            </h2>
            
            <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
              Rejoignez les établissements qui ont déjà adopté une solution moderne 
              pour leurs rendez-vous parents-professeurs.
            </p>

            {/* Features list */}
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              {[
                "Installation rapide",
                "Support dédié",
                "Formation incluse",
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-2 text-white/90 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  {feature}
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/booking">
                <Button 
                  size="xl" 
                  className="bg-white text-primary hover:bg-white/90 shadow-lg"
                >
                  Essayer maintenant
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="xl"
                className="text-white border-2 border-white/30 hover:bg-white/10"
              >
                Demander une démo
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
