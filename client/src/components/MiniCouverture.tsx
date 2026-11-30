import { BookOpen } from "lucide-react";
import { couleurCouverture, urlCouverture } from "../constants";

interface MiniCouvertureProps {
  titre: string; // le titre du livre (texte alternatif, ou écrit sur la couverture par défaut)
  coverUrl: string | null; // l'image Google, ou null : couverture par défaut
  couleur: number; // un nombre pour choisir la couleur par défaut (l'id du livre, ou sa position)
  // sm : 64 px de large (résultats de recherche) ; md : 84 px, avec l'icône (accueil)
  taille?: "sm" | "md";
}

// Les classes qui changent selon la taille
const TAILLES = {
  sm: { largeur: "w-16", bloc: "p-1.5", texte: "text-[10px]" },
  md: { largeur: "w-[84px]", bloc: "p-2", texte: "text-xs" },
};

export default function MiniCouverture({
  titre,
  coverUrl,
  couleur,
  taille = "sm",
}: MiniCouvertureProps) {
  const { largeur, bloc, texte } = TAILLES[taille];

  if (coverUrl) {
    return (
      <img
        src={urlCouverture(coverUrl)}
        alt={`Couverture de ${titre}`}
        // ring-1 ring-ink/10 : un contour très léger (1 px, autour de l'image), pour qu'une couverture blanche se détache de la carte blanche
        className={`${largeur} shrink-0 aspect-2/3 object-cover rounded-md shadow-card ring-1 ring-ink/10`}
      />
    );
  }

  return (
    // aria-hidden : le titre est toujours écrit juste à côté de la couverture
    <div
      aria-hidden="true"
      className={`${largeur} ${bloc} shrink-0 aspect-2/3 rounded-md shadow-card flex flex-col justify-between overflow-hidden ${couleurCouverture(couleur)}`}
    >
      {/* L'icône seulement en taille md (comme sur la maquette Accueil) ; un span vide garde le titre en bas */}
      {taille === "md" ? <BookOpen size={14} /> : <span />}
      {/* line-clamp-4 : 4 lignes max puis « … ».
          break-normal : un mot trop long n'est pas coupé en deux, il dépasse et le bord le cache
          (overflow-hidden sur le bloc), comme sur la maquette (« prodigieus… ») */}
      <p
        className={`font-heading ${texte} font-bold leading-tight line-clamp-4 break-normal`}
      >
        {titre}
      </p>
    </div>
  );
}
