import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BookOpen, Bookmark, ChevronRight, CircleCheck } from "lucide-react";
import { getBooks, getStats } from "../api";
import { MESSAGES_VIDE, PRENOM } from "../constants";
import type { Book, Stats } from "../types";
import icone from "../assets/BookFolio-icone.svg";
import Card from "../components/ui/Card";
import ButtonLink from "../components/ui/ButtonLink";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import BookCard from "../components/BookCard";
import CompteurStatut from "../components/CompteurStatut";
import LectureActuelle from "../components/LectureActuelle";

// La phrase sous le titre, selon le nombre de livres :
// « 15 livres dans ta bibliothèque, dont 3 en cours de lecture. »
function phraseAccueil(total: number, enCours: number): string {
  if (total === 0) return "Ta bibliothèque est vide pour l'instant.";
  const debut = `${total} livre${total > 1 ? "s" : ""} dans ta bibliothèque`;
  return enCours > 0
    ? `${debut}, dont ${enCours} en cours de lecture.`
    : `${debut}.`;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [enCours, setEnCours] = useState<Book[]>([]);
  const [lus, setLus] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Les 3 chargements partent en même temps ; .then attend qu'ils soient tous finis.
  // Les réponses arrivent dans le même ordre que les appels
  useEffect(() => {
    Promise.all([getStats(), getBooks("en_cours"), getBooks("lu")])
      .then(([statistiques, livresEnCours, livresLus]) => {
        setStats(statistiques);
        setEnCours(livresEnCours);
        // Le serveur trie par date de modification (le plus récent d'abord) : on garde les 4 premiers
        setLus(livresLus.slice(0, 4));
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      {/* React 19 place ce <title> dans le <head> */}
      <title>Accueil · BookFolio</title>

      {/* En-tête : bonjour, titre, phrase et bouton, avec l'illustration à droite */}
      <Card className="relative overflow-hidden p-6 md:p-10">
        {/* Illustration (ordinateur seulement) : l'icône en grand sur un disque pêche pâle.
            Décorative : alt vide et aria-hidden */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -top-12 right-10 w-72 h-72 rounded-full bg-peach-pale"
        />
        <img
          src={icone}
          alt=""
          className="hidden lg:block absolute right-20 top-1/2 -translate-y-1/2 h-48 w-auto"
        />

        {/* relative : le texte passe au-dessus du disque ; lg:pr-80 lui laisse la place de l'illustration */}
        <div className="relative lg:pr-80">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink/70">
            Bonjour {PRENOM}
          </p>
          {/* &nbsp; : une espace insécable, le « ? » ne part jamais seul à la ligne */}
          <h1 className="mt-2 font-heading text-2xl md:text-title font-bold leading-tight">
            Quel livre ajouter aujourd'hui&nbsp;?
          </h1>
          {stats && (
            <p className="mt-3 text-ink/70">
              {phraseAccueil(stats.total, stats.parStatut.en_cours)}
            </p>
          )}
          <div className="mt-6">
            <ButtonLink to="/ajouter">+ Ajouter un livre</ButtonLink>
          </div>
        </div>
      </Card>

      {/* Erreur : même bandeau que les autres pages, annoncé par le lecteur d'écran */}
      {error && (
        <p
          role="alert"
          className="mt-8 rounded-control bg-danger-line px-4 py-3 text-sm text-danger"
        >
          Un problème est survenu : {error}
        </p>
      )}

      {stats && (
        <>
          {/* Les 3 compteurs : l'un sous l'autre sur téléphone, sur une ligne à partir de sm */}
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <CompteurStatut
              statut="a_lire"
              label="À lire"
              nombre={stats.parStatut.a_lire}
              icone={<Bookmark size={20} aria-hidden="true" />}
            />
            <CompteurStatut
              statut="en_cours"
              label="En cours"
              nombre={stats.parStatut.en_cours}
              icone={<BookOpen size={20} aria-hidden="true" />}
            />
            <CompteurStatut
              statut="lu"
              label="Lus"
              nombre={stats.parStatut.lu}
              icone={<CircleCheck size={20} aria-hidden="true" />}
            />
          </div>

          {/* Ma lecture actuelle : une carte par livre en cours */}
          <section className="mt-10">
            <h2 className="font-heading text-2xl font-semibold">
              Ma lecture actuelle
            </h2>
            {enCours.length === 0 ? (
              // Une sortie : aller choisir sa prochaine lecture dans la pile « À lire »
              <EmptyState message={MESSAGES_VIDE.en_cours}>
                <ButtonLink to="/bibliotheque?statut=a_lire" variant="secondary">
                  Choisir un livre dans ma bibliothèque
                </ButtonLink>
              </EmptyState>
            ) : (
              // grid-cols-1 : sur téléphone, la colonne prend la largeur de l'écran (sans ça,
              // elle prend celle du titre le plus long et la carte déborde)
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {enCours.map((book) => (
                  <LectureActuelle key={book.id} book={book} />
                ))}
              </div>
            )}
          </section>

          {/* Mes dernières lectures : les 4 derniers livres lus, avec leurs étoiles */}
          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-2xl font-semibold">
                Mes dernières lectures
              </h2>
              {lus.length > 0 && (
                // py-3 -my-3 : la zone cliquable fait 44 px de haut (confort au doigt),
                // mais la marge négative annule cet espace : la mise en page ne bouge pas
                <Link
                  to="/bibliotheque?statut=lu"
                  className="flex items-center gap-1 py-3 -my-3 rounded-control text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Voir tous mes livres lus
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
            {lus.length === 0 ? (
              <EmptyState message={MESSAGES_VIDE.lu} />
            ) : (
              <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
                {lus.map((book) => (
                  // h3 : la section a déjà son h2 « Mes dernières lectures »
                  <BookCard key={book.id} book={book} niveauTitre="h3" />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
