import type { Stats, Statut } from "../types";

// Liste des onglets
const ONGLETS: { valeur: Statut | ""; label: string }[] = [
  { valeur: "", label: "Tous" },
  { valeur: "a_lire", label: "À lire" },
  { valeur: "en_cours", label: "En cours" },
  { valeur: "lu", label: "Lus" },
];

interface StatusTabsProps {
  current: Statut | "";
  onChange: (s: Statut | "") => void;
  counts: Stats["parStatut"];
}
export default function StatutsTabs({
  current,
  onChange,
  counts,
}: StatusTabsProps) {
  // Total des livres = La somme des 3 statuts
  const total = counts.a_lire + counts.en_cours + counts.lu;

  return (
    // Téléphone : 4 colonnes égales sur toute la largeur, le nombre sous le libellé
    // (en ligne, les 4 onglets faisaient 449 px pour 357 de place : « Lus » était coupé).
    // À partir de sm (640 px) : sur une ligne, comme sur la maquette
    <div className="grid grid-cols-4 sm:inline-flex max-w-full gap-1 p-1 bg-white border border-line rounded-control">
      {ONGLETS.map((onglet) => {
        const actif = onglet.valeur === current;
        const nombre = onglet.valeur === "" ? total : counts[onglet.valeur];

        return (
          <button
            key={onglet.label}
            type="button"
            aria-pressed={actif}
            onClick={() => onChange(onglet.valeur)}
            // whitespace-nowrap : « À lire » ne se coupe jamais en deux lignes
            // flex-col sm:flex-row : nombre sous le libellé sur téléphone, à côté ensuite ;
            // text-sm et px-2 sur téléphone pour que « En cours » tienne dans sa colonne
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 whitespace-nowrap px-2 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-control font-medium cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
              actif ? "bg-primary text-white" : "text-ink"
            }`}
          >
            {onglet.label}
            <span
              className={`rounded-full px-2 text-xs ${
                actif ? "bg-white/20 text-white" : "bg-muted text-ink"
              }`}
            >
              {nombre}
            </span>
          </button>
        );
      })}
    </div>
  );
}
