import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { getAuteurs, getBooks, getStats } from "../api";
import type { Book, Genre, Statut, Stats } from "../types";
import { GENRES, MESSAGES_VIDE, STATUTS } from "../constants";
import Button from "../components/ui/Button";
import ButtonLink from "../components/ui/ButtonLink";
import BookCard from "../components/BookCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import StatutsTabs from "../components/StatutsTabs";
import SearchBar from "../components/SearchBar";
import FiltresBibliotheque, {
  type ChoixGenre,
} from "../components/FiltresBibliotheque";

// Transforme le « ?statut=… » de l'adresse en statut d'onglet.
// On vérifie que c'est un vrai statut (une clé de STATUTS) : n'importe qui peut taper
// « ?statut=banane » dans la barre d'adresse. Absent ou inconnu → "" (l'onglet « Tous »).
// Object.hasOwn plutôt que « in » : « in » accepte aussi les clés héritées comme « toString »
function lireStatut(valeur: string | null): Statut | "" {
  return valeur !== null && Object.hasOwn(STATUTS, valeur)
    ? (valeur as Statut)
    : "";
}

// Même principe pour « ?genre=… » : une clé de GENRES, "aucun" (« Non classé »), sinon "" (« Toutes »)
function lireGenre(valeur: string | null): ChoixGenre {
  if (valeur === "aucun") return "aucun";
  return valeur !== null && Object.hasOwn(GENRES, valeur)
    ? (valeur as Genre)
    : "";
}

export default function LibraryPage() {
  // la liste des livres
  const [books, setBooks] = useState<Book[]>([]);
  // Nombre total de livres
  const [stats, setStats] = useState<Stats | null>(null);
  // L'onglet et les filtres sont rangés dans l'adresse
  // (/bibliotheque?statut=lu&genre=policier&auteur=Annie+Ernaux), pas dans des useState :
  // un lien peut ainsi ouvrir directement la bonne vue. "" = Tous / Toutes
  const [searchParams, setSearchParams] = useSearchParams();
  const status = lireStatut(searchParams.get("statut"));
  const genre = lireGenre(searchParams.get("genre"));
  const auteur = searchParams.get("auteur") ?? "";

  // Change un seul paramètre de l'adresse, en gardant les autres
  // (sinon choisir un onglet effacerait les filtres, et inversement).
  // new URLSearchParams(searchParams) : une copie, qu'on modifie avant de la donner à React Router.
  // Valeur vide → on retire le paramètre, pour garder une adresse propre.
  // replace: true : remplace l'adresse au lieu d'en ajouter une à l'historique,
  // ainsi le bouton « Retour » du navigateur ramène à la page d'avant, pas au filtre d'avant
  function changerParam(cle: string, valeur: string) {
    const params = new URLSearchParams(searchParams);
    if (valeur) params.set(cle, valeur);
    else params.delete(cle);
    setSearchParams(params, { replace: true });
  }

  // Un filtre (catégorie ou auteur) est-il actif ?
  const filtreActif = genre !== "" || auteur !== "";
  // Les auteurs du menu « Auteur »
  const [auteurs, setAuteurs] = useState<string[]>([]);
  // Chargement en cours
  const [loading, setLoading] = useState(true);
  // Les erreurs
  const [error, setError] = useState<string | null>(null);
  // Barre de recherche
  const [q, setQ] = useState("");
  // Référence vers le champ de recherche (l'élément <input> du DOM), pour lui redonner le focus
  const champRecherche = useRef<HTMLInputElement>(null);

  // Retire les 2 filtres (catégorie, auteur), mais garde l'onglet et la recherche.
  // Les 2 paramètres sont retirés d'un coup : deux changerParam de suite ne marcheraient pas,
  // le 2ᵉ repartirait de l'ancienne adresse et remettrait le 1ᵉʳ filtre.
  // Le bouton « Effacer les filtres » disparaît : on met le focus dans la recherche, juste au-dessus
  function effacerFiltres() {
    const params = new URLSearchParams(searchParams);
    params.delete("genre");
    params.delete("auteur");
    setSearchParams(params, { replace: true });
    champRecherche.current?.focus();
  }

  // État vide : on retire tout ce qui restreint la liste (recherche et filtres), sauf l'onglet.
  // Le bouton de l'état vide disparaît avec les livres qui reviennent : effacerFiltres
  // remet le curseur dans la recherche, pour que le focus clavier ne se perde pas
  function toutEffacer() {
    effacerFiltres();
    setQ("");
  }

  // Se recharge automatiquement à chaque changement d'onglet, de recherche ou de filtre
  useEffect(() => {
    getBooks(status, q, {
      genre: genre || undefined, // "" (Toutes) → pas de filtre
      auteur: auteur || undefined,
    })
      .then((livres) => {
        setBooks(livres);
        setError(null); // le chargement a réussi : on retire l'ancien bandeau d'erreur
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, q, genre, auteur]);

  // Les stats (total, compteurs par statut) et la liste des auteurs, une seule fois
  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err: Error) => setError(err.message));
    getAuteurs()
      .then(setAuteurs)
      .catch((err: Error) => setError(err.message));
  }, []);

  // Aucun livre du tout dans la bibliothèque (pas seulement dans l'onglet ou avec ces filtres)
  const bibliothequeVide = stats?.total === 0;

  if (loading) return <Loader />;

  return (
    <div>
      {/* React 19 place ce <title> dans le <head> */}
      <title>Ma bibliothèque · BookFolio</title>
      {/* En-tête de la page*/}
      {/* flex-wrap : sur un écran étroit, le bouton passe sous le titre au lieu de l'écraser */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          {stats && (
            <p className="text-xs font-semibold uppercase tracking-widest text-ink/70">
              {stats.total} livre{stats.total > 1 ? "s" : ""}
            </p>
          )}
          <h1 className="font-heading text-2xl md:text-title font-bold leading-tight">
            Ma bibliothèque
          </h1>
        </div>
        <ButtonLink to="/ajouter">+ Ajouter un livre</ButtonLink>
      </div>
      {/* Bibliothèque vide : pas d'onglets (tous à 0) ni de filtres, seulement l'état vide plus bas */}
      {!bibliothequeVide && (
        <>
          {/* Téléphone : onglets puis recherche, l'un sous l'autre. À partir de md (768 px) : sur une ligne */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            {/* Stats des livres */}
            {stats && (
              <StatutsTabs
                current={status}
                onChange={(nouveau) => changerParam("statut", nouveau)}
                counts={stats.parStatut}
              />
            )}
            {/* Barre de recherche */}
            <div className="w-full md:w-96">
              <SearchBar ref={champRecherche} value={q} onChange={setQ} />
            </div>
          </div>
          {/* Filtres (étape 13.4) : absents de la maquette, placés sous les onglets.
              Le bouton n'apparaît que si un filtre est actif, et qu'il reste des livres
              (sinon c'est l'état vide, plus bas, qui propose de tout effacer : pas deux fois le même bouton).
              mt-6 : un peu plus d'espace qu'entre un libellé et son champ, les filtres forment leur propre groupe */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            <FiltresBibliotheque
              genre={genre}
              auteur={auteur}
              auteurs={auteurs}
              onChangeGenre={(nouveau) => changerParam("genre", nouveau)}
              onChangeAuteur={(nouveau) => changerParam("auteur", nouveau)}
            />
            {filtreActif && books.length > 0 && (
              <Button variant="secondary" onClick={effacerFiltres}>
                Effacer les filtres
              </Button>
            )}
          </div>
        </>
      )}
      {/* Erreur : un bandeau au-dessus de la grille, le reste de la page reste affiché */}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-control bg-danger-line px-4 py-3 text-sm text-danger"
        >
          Un problème est survenu : {error}
        </p>
      )}
      {/* Nombre de livres affichés (caché en cas d'erreur : il serait faux,
          et quand il n'y a aucun livre : « 0 livre » répéterait le message de l'état vide) */}
      {!error && books.length > 0 && (
        <p className="mt-6 mb-4 text-sm text-ink/70">
          {books.length} livre{books.length > 1 ? "s" : ""}
        </p>
      )}
      {/* Grille des livres (en cas d'erreur, pas de message « vide » trompeur) */}
      {error ? null : books.length === 0 ? (
        <EmptyState
          message={
            bibliothequeVide
              ? MESSAGES_VIDE[""] // même avec ?statut=lu dans l'adresse : « bibliothèque vide »
              : filtreActif
              ? "Aucun livre ne correspond à ces filtres"
              : q
                ? `Aucun livre ne correspond à « ${q} »`
                : MESSAGES_VIDE[status]
          }
        >
          {/* Une sortie : tout effacer fait réapparaître les livres de l'onglet */}
          {(q || filtreActif) && (
            <Button variant="secondary" onClick={toutEffacer}>
              {q && filtreActif
                ? "Effacer la recherche et les filtres"
                : filtreActif
                  ? "Effacer les filtres"
                  : "Effacer la recherche"}
            </Button>
          )}
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
