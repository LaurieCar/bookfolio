import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ResumeProps {
  texte: string;
}

// Le résumé d'un livre : coupé à 4 lignes, avec « Lire la suite » s'il est plus long
export default function Resume({ texte }: ResumeProps) {
  const [ouvert, setOuvert] = useState(false); // le résumé est-il affiché en entier ?
  const [tropLong, setTropLong] = useState(false); // dépasse-t-il 4 lignes ?
  const paragrapheRef = useRef<HTMLParagraphElement>(null);
  const id = useId(); // relie le bouton au paragraphe (aria-controls)

  // On mesure si le texte est vraiment coupé, au lieu de deviner avec un nombre de caractères :
  // scrollHeight = la hauteur du texte entier, clientHeight = la hauteur visible (4 lignes).
  // ResizeObserver refait la mesure quand la largeur change (fenêtre redimensionnée, téléphone tourné)
  useEffect(() => {
    const paragraphe = paragrapheRef.current;
    // Résumé ouvert : on ne mesure pas (rien n'est coupé), le bouton « Réduire » reste affiché
    if (!paragraphe || ouvert) return;

    const observateur = new ResizeObserver(() =>
      setTropLong(paragraphe.scrollHeight > paragraphe.clientHeight),
    );
    observateur.observe(paragraphe); // mesure une 1ʳᵉ fois tout de suite, puis à chaque changement
    return () => observateur.disconnect(); // nettoyage : on arrête d'observer
  }, [ouvert, texte]);

  return (
    <div>
      {/* line-clamp-4 : 4 lignes au maximum, puis « … » ; retiré quand le résumé est ouvert */}
      <p
        id={id}
        ref={paragrapheRef}
        className={`max-w-xl leading-relaxed ${ouvert ? "" : "line-clamp-4"}`}
      >
        {texte}
      </p>

      {/* Le bouton n'apparaît que si le texte est coupé (ou déjà ouvert, pour pouvoir le réduire) */}
      {(tropLong || ouvert) && (
        <button
          type="button"
          // aria-expanded : le lecteur d'écran annonce « développé » ou « réduit »
          aria-expanded={ouvert}
          aria-controls={id}
          onClick={() => setOuvert(!ouvert)}
          className="mt-2 flex items-center gap-1 rounded-control text-sm font-medium text-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {ouvert ? "Réduire" : "Lire la suite"}
          {ouvert ? (
            <ChevronUp size={16} aria-hidden="true" />
          ) : (
            <ChevronDown size={16} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
