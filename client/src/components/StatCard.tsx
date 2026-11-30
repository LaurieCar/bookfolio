import type { ReactNode } from "react";

interface StatCardProps {
  label: string; // le libellé en haut, ex. « Pages lues »
  valeur: string; // le grand chiffre, déjà mis en forme (ex. « 1 968 »)
  legende: string; // le petit texte sous le chiffre, ex. « sur les livres lus »
  // Facultatif : les couleurs d'un statut (ex. STATUTS.lu.classes).
  // Sans classes, la carte est blanche avec l'ombre de la charte
  classes?: string;
  icone?: ReactNode; // facultatif : une icône après le chiffre (l'étoile de la note)
}

export default function StatCard({
  label,
  valeur,
  legende,
  classes,
  icone,
}: StatCardProps) {
  // Carte blanche : libellé et légende en gris.
  // Carte de statut : tout le texte prend la couleur du statut (comme sur la maquette)
  const gris = classes ? "" : "text-ink/70";

  return (
    // Une div et pas Card : une couleur de fond passée à Card pourrait perdre contre son bg-white
    <div className={`rounded-card p-5 ${classes ?? "bg-white shadow-card"}`}>
      <p className={`text-sm font-semibold ${gris}`}>{label}</p>
      {/* Poppins pour les chiffres mis en avant (charte) */}
      <p className="mt-1 flex items-center gap-2 font-heading text-4xl font-bold">
        {valeur}
        {icone}
      </p>
      <p className={`mt-1 text-xs ${gris}`}>{legende}</p>
    </div>
  );
}
