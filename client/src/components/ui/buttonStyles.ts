export type Variante ="primary" | "secondary";

// Classes propres à chaque variante
const VARIANTES: Record<Variante, string> = {
  primary: "bg-primary text-white hover:bg-primary/90",
  // Contour bleu (décidé le 01/12) : l'ancien contour gris clair ne se voyait pas sur le fond crème.
  // Écart volontaire avec la charte (qui dit « bordure subtile, texte anthracite »).
  // Au survol, le bouton se remplit de bleu, comme le bouton Supprimer se remplit de rouge
  secondary:
    "bg-white border border-primary text-primary hover:bg-primary hover:text-white",
};

// Renvoie toutes les classes des boutons communs + les variantes
export function classesBouton(variant: Variante = "primary"): string {
  return `inline-flex h-[46px] items-center justify-center gap-2 px-4 rounded-control font-heading font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTES[variant]}`;
}
