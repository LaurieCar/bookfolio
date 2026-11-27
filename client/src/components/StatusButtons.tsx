import { STATUTS } from "../constants";
import type { Statut } from "../types";

// ordre des boutons
const ORDRE: Statut[] = ["a_lire", "en_cours", "lu"];

interface StatusButtonsProps {
  current: Statut;
  onChange: (s: Statut) => void;
  labelledBy?: string; // id de l'élément qui sert de titre au groupe de boutons
}

export default function StatusButton({
  current,
  onChange,
  labelledBy,
}: StatusButtonsProps) {
  return (
    // role="group" + aria-labelledby : le lecteur d'écran annonce le titre du groupe (labelledBy) avant les boutons
    // flex-wrap : sur un écran étroit, les boutons passent à la ligne au lieu de déborder
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="flex flex-wrap gap-3"
    >
      {ORDRE.map((statut) => {
        const actif = statut === current;
        return (
          <button
            key={statut}
            type="button"
            aria-pressed={actif}
            onClick={() => onChange(statut)}
            className={`h-[46px] w-30 rounded-control border font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              actif
                ? // couleurs du statut (comme le badge) ; border-current = bordure de la couleur du texte
                  `${STATUTS[statut].classes} border-current`
                : "bg-white text-ink border-line"
            }`}
          >
            {actif && "✓ "}
            {STATUTS[statut].label}
          </button>
        );
      })}
    </div>
  );
}
