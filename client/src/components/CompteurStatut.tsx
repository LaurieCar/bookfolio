import type { ReactNode } from "react";
import { Link } from "react-router";
import { STATUTS } from "../constants";
import type { Statut } from "../types";

interface CompteurStatutProps {
  statut: Statut; // pour les couleurs (les mêmes que les badges)
  label: string; // « À lire », « En cours », « Lus » (au pluriel, comme les onglets)
  nombre: number;
  icone: ReactNode; // l'icône dans le carré blanc
}

// Un compteur de l'accueil : icône, libellé, et le chiffre à droite.
// C'est un lien vers Ma bibliothèque, ouverte directement sur l'onglet du statut
// (ex. /bibliotheque?statut=lu : LibraryPage lit ce « ?statut= » dans l'adresse)
export default function CompteurStatut({
  statut,
  label,
  nombre,
  icone,
}: CompteurStatutProps) {
  return (
    <Link
      to={`/bibliotheque?statut=${statut}`}
      className={`flex items-center gap-4 rounded-card p-5 ${STATUTS[statut].classes} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
    >
      {/* Le carré blanc avec l'icône */}
      {/* p-3.5 : 14 px autour d'une icône de 20 px = un carré de 48 px (maquette) */}
      <span className="rounded-control bg-white p-3.5">{icone}</span>
      <span className="font-medium">{label}</span>
      {/* ml-auto : pousse le chiffre tout à droite ; text-title = 32 px (token @theme), comme sur la maquette */}
      <span className="ml-auto font-heading text-title font-bold">
        {nombre}
      </span>
    </Link>
  );
}
