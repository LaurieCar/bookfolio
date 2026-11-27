import { useState } from "react";
import { NavLink } from "react-router";
import { Menu, X } from "lucide-react";
import icone from "../assets/BookFolio-icone.svg";

// Les liens du menu, écrits une seule fois pour l'ordinateur et le téléphone
// end : « Accueil » (/) n'est actif que sur la page d'accueil, pas sur toutes les pages
const LIENS = [
  { to: "/", label: "Accueil", end: true },
  { to: "/bibliotheque", label: "Ma bibliothèque", end: false },
  { to: "/ajouter", label: "Ajouter un livre", end: false },
  { to: "/stats", label: "Statistiques", end: false },
];

// Contour de focus commun à tous les éléments cliquables du menu
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function Navbar() {
  // Téléphone : le menu est-il ouvert ?
  const [ouvert, setOuvert] = useState(false);

  // Maquette : le lien de la page actuelle a une pastille vert clair
  const lienClasses = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-control font-medium ${FOCUS} ` +
    (isActive ? "bg-lu text-lu-text" : "text-ink");

  return (
    <header className="bg-white border-b border-line">
      <nav className="max-w-6xl mx-auto p-4">
        <div className="flex items-center justify-between">
          {/* À gauche : l'icône et le nom de l'appli */}
          <NavLink
            to="/"
            onClick={() => setOuvert(false)}
            className={`flex items-center gap-2 font-heading text-xl font-bold rounded-control ${FOCUS}`}
          >
            {/* alt vide : le nom « BookFolio » est écrit juste à côté */}
            <img src={icone} alt="" className="h-9 w-auto" />
            BookFolio
          </NavLink>

          {/* Ordinateur (md = 768 px et plus) : les liens sur une ligne */}
          <div className="hidden md:flex gap-2">
            {LIENS.map((lien) => (
              <NavLink
                key={lien.to}
                to={lien.to}
                end={lien.end}
                className={lienClasses}
              >
                {lien.label}
              </NavLink>
            ))}
          </div>

          {/* Téléphone : le bouton « burger » qui ouvre ou ferme le menu */}
          {/* aria-expanded : dit au lecteur d'écran si le menu est ouvert ;
              aria-controls : indique quel élément le bouton ouvre (id="menu-mobile") */}
          <button
            type="button"
            onClick={() => setOuvert(!ouvert)}
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
            className={`md:hidden p-2 rounded-control text-ink cursor-pointer ${FOCUS}`}
          >
            {ouvert ? (
              <X size={24} aria-hidden="true" />
            ) : (
              <Menu size={24} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Téléphone : les liens les uns sous les autres, seulement si le menu est ouvert.
            Un clic sur un lien referme le menu. */}
        {ouvert && (
          <div id="menu-mobile" className="md:hidden mt-4 flex flex-col gap-1">
            {LIENS.map((lien) => (
              <NavLink
                key={lien.to}
                to={lien.to}
                end={lien.end}
                onClick={() => setOuvert(false)}
                className={lienClasses}
              >
                {lien.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
