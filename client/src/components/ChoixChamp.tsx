import type { ChampRecherche } from "../types";

// Les 3 choix, dans l'ordre d'affichage
const CHOIX: { valeur: ChampRecherche; label: string }[] = [
  { valeur: "tout", label: "Tout" },
  { valeur: "titre", label: "Titre" },
  { valeur: "auteur", label: "Auteur" },
];

interface ChoixChampProps {
  current: ChampRecherche;
  onChange: (champ: ChampRecherche) => void;
}

// « Chercher dans : [Tout] [Titre] [Auteur] » — même style que les onglets de Ma bibliothèque
export default function ChoixChamp({ current, onChange }: ChoixChampProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* id : le groupe de boutons utilise ce texte comme nom (aria-labelledby) */}
      <span id="choix-champ" className="text-sm font-medium">
        Chercher dans :
      </span>
      <div
        role="group"
        aria-labelledby="choix-champ"
        className="inline-flex gap-1 p-1 bg-white border border-line rounded-control"
      >
        {CHOIX.map((choix) => {
          const actif = choix.valeur === current;
          return (
            <button
              key={choix.valeur}
              type="button" // sinon, dans un <form>, le bouton enverrait le formulaire
              aria-pressed={actif} // le lecteur d'écran annonce le choix actif comme « enfoncé »
              onClick={() => onChange(choix.valeur)}
              className={`px-4 py-1.5 rounded-control text-sm font-medium cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
                actif ? "bg-primary text-white" : "text-ink"
              }`}
            >
              {choix.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
