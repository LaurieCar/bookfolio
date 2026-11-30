import { Link } from "react-router";
import { BookOpen } from "lucide-react";
import Card from "./ui/Card";
import StatusBadge from "./StatusBadge";
import StarRating from "./StarRating";
import { couleurCouverture, urlCouverture } from "../constants";
import type { Book } from "../types";

interface BookCardProps {
  book: Book;
  // Facultatif : la balise du titre. "h2" par défaut (Ma bibliothèque : directement sous le h1) ;
  // "h3" quand les cartes sont dans une section qui a déjà son h2 (accueil)
  niveauTitre?: "h2" | "h3";
}

export default function BookCard({ book, niveauTitre = "h2" }: BookCardProps) {
  // Une balise peut être une variable, si son nom commence par une majuscule
  const Titre = niveauTitre;
  return (
    // block + rounded-card : le contour de focus suit les coins arrondis de la carte
    <Link
      to={`/livre/${book.id}`}
      className="block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Card className="p-4 flex flex-col gap-2 h-full">
        {/* La couverture = si on a book.cover url sinon par défaut*/}
        {book.cover_url ? (
          <img
            src={urlCouverture(book.cover_url)}
            alt={`Couverture de ${book.title}`}
            className="aspect-2/3 w-full object-cover rounded-card shadow-card"
          />
        ) : (
          // aria-hidden : le titre et l'auteur sont déjà lus juste en dessous
          <div
            aria-hidden="true"
            className={`aspect-2/3 w-full rounded-card flex flex-col p-4 ${couleurCouverture(book.id)}`}
          >
            <BookOpen size={20} aria-hidden="true" />
            <p className="flex-1 flex items-center font-heading font-bold">
              {book.title}
            </p>
            <p className="text-xs">{book.authors || "Auteur inconnu"}</p>
          </div>
        )}

        {/* Le titre */}
        {/* h2 ou h3 selon la page, pour ne pas sauter de niveau (le style ne change pas) */}
        <Titre className="font-heading font-semibold truncate">
          {book.title}
        </Titre>
        {/* L'auteur */}
        <p className="text-sm text-ink/70 truncate">
          {book.authors || "Auteur inconnu"}
        </p>
        {/* Le badge à gauche (dans une div, sinon il s'étire sur toute la largeur),
            et les étoiles à droite, seulement pour un livre lu et noté */}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={book.status} />
          {book.status === "lu" && book.rating !== null && (
            <StarRating value={book.rating} size={12} />
          )}
        </div>
      </Card>
    </Link>
  );
}
