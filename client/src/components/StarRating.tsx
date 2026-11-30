import { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  value: number | null; // la note de 1 à 5, ou null si pas de note
  // Facultatif : sans onChange, les étoiles sont en lecture seule (cartes)
  // null = la note est retirée (on a recliqué sur la même étoile)
  onChange?: (note: number | null) => void;
  size?: number; // taille des étoiles en px (24 sur la fiche, 12 sur les cartes)
  labelledBy?: string; // id du texte qui nomme le groupe (« Ma note : … »)
}

// [1, 2, 3, 4, 5] : Array.from crée 5 cases, et chaque case vaut sa position + 1
const NOTES = Array.from({ length: 5 }, (_, i) => i + 1);

// Une étoile : pleine (pêche) si elle fait partie de la note, vide (contour gris) sinon
function Etoile({ pleine, size }: { pleine: boolean; size: number }) {
  return (
    <Star
      size={size}
      aria-hidden="true"
      fill={pleine ? "currentColor" : "none"} // currentColor = la couleur du texte
      className={pleine ? "text-peach" : "text-line"}
    />
  );
}

export default function StarRating({
  value,
  onChange,
  size = 24,
  labelledBy,
}: StarRatingProps) {
  // Bonus : l'étoile survolée par la souris (null = pas de survol)
  const [survol, setSurvol] = useState<number | null>(null);

  // Lecture seule : de simples icônes, et une phrase pour le lecteur d'écran
  if (!onChange) {
    return (
      // role="img" : le groupe d'étoiles est lu comme une seule image, avec ce nom
      <span
        role="img"
        aria-label={value ? `Note : ${value} sur 5` : "Pas encore noté"}
        className="inline-flex gap-0.5"
      >
        {NOTES.map((n) => (
          <Etoile key={n} pleine={value !== null && n <= value} size={size} />
        ))}
      </span>
    );
  }

  // Pendant le survol, on montre la note qu'on obtiendrait en cliquant
  const affichee = survol ?? value ?? 0;

  return (
    // role="group" + aria-labelledby : les 5 boutons sont annoncés comme un ensemble « Ma note »
    <div
      role="group"
      aria-labelledby={labelledBy}
      // Téléphone : pas d'écart, ce sont les zones cliquables (plus grandes) qui espacent les étoiles,
      // et -ml-2 recule le groupe de 8 px pour que la 1ʳᵉ étoile reste alignée avec « Ma note »
      className="flex -ml-2 sm:ml-0 sm:gap-2"
      onMouseLeave={() => setSurvol(null)}
    >
      {NOTES.map((n) => (
        <button
          key={n}
          type="button"
          // Recliquer sur l'étoile de la note actuelle retire la note
          onClick={() => onChange(n === value ? null : n)}
          onMouseEnter={() => setSurvol(n)}
          aria-label={`Noter ${n} sur 5`}
          aria-pressed={n === value} // la note choisie est « enfoncée »
          // p-2 : sur téléphone, une zone de 40 px autour de l'étoile, plus facile à toucher du doigt
          // sm:p-0.5 : à partir de 640 px (souris), la zone redevient serrée (28 px)
          className="p-2 sm:p-0.5 rounded-control cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Etoile pleine={n <= affichee} size={size} />
        </button>
      ))}
    </div>
  );
}
