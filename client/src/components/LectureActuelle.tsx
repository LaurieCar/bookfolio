import { Link } from "react-router";
import Card from "./ui/Card";
import MiniCouverture from "./MiniCouverture";
import StatusBadge from "./StatusBadge";
import type { Book } from "../types";

interface LectureActuelleProps {
  book: Book; // un livre en cours
}

// La carte d'un livre en cours (accueil) : petite couverture à gauche, infos à droite.
// Toute la carte est un lien vers la fiche du livre
export default function LectureActuelle({ book }: LectureActuelleProps) {
  return (
    <Link
      to={`/livre/${book.id}`}
      className="block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card className="p-4 flex items-center gap-4 h-full">
        {/* couleur = l'id du livre : la même couleur que sa carte dans Ma bibliothèque */}
        <MiniCouverture
          titre={book.title}
          coverUrl={book.cover_url}
          couleur={book.id}
          taille="md"
        />
        {/* min-w-0 : permet à truncate de couper un titre trop long */}
        <div className="min-w-0 space-y-1">
          <h3 className="font-heading text-lg font-semibold truncate">
            {book.title}
          </h3>
          <p className="text-sm text-ink/70 truncate">
            {book.authors || "Auteur inconnu"}
          </p>
          <div className="pt-1">
            <StatusBadge status={book.status} />
          </div>
        </div>
      </Card>
    </Link>
  );
}
