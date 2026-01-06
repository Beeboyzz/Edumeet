import { Calendar } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-background">
                EduMeet
              </span>
            </Link>
            <p className="text-background/60 text-sm">
              La plateforme de réservation pour les rendez-vous parents-professeurs.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Produit</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><Link to="/" className="hover:text-background transition-colors">Fonctionnalités</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">Tarifs</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">Sécurité</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Ressources</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><Link to="/" className="hover:text-background transition-colors">Documentation</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">Guide de démarrage</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><Link to="/" className="hover:text-background transition-colors">Support</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">Demander une démo</Link></li>
              <li><Link to="/" className="hover:text-background transition-colors">Nous contacter</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-background/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-background/60">
            © 2026 EduMeet. Tous droits réservés.
          </p>
          <div className="flex gap-6 text-sm text-background/60">
            <Link to="/" className="hover:text-background transition-colors">Mentions légales</Link>
            <Link to="/" className="hover:text-background transition-colors">Politique de confidentialité</Link>
            <Link to="/" className="hover:text-background transition-colors">CGU</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
