import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { getBooks, getStats } from "../api";
import type { Book, Statut, Stats } from "../types";
import { MESSAGES_VIDE, STATUTS } from "../constants";
import Button from "../components/ui/Button";
import ButtonLink from "../components/ui/ButtonLink";
import BookCard from "../components/BookCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import StatutsTabs from "../components/StatutsTabs";
import SearchBar from "../components/SearchBar";

// Transforme le « ?statut=… » de l'adresse en statut d'onglet.
// On vérifie que c'est un vrai statut (une clé de STATUTS) : n'importe qui peut taper
// « ?statut=banane » dans la barre d'adresse. Absent ou inconnu → "" (l'onglet « Tous »).
// Object.hasOwn plutôt que « in » : « in » accepte aussi les clés héritées comme « toString »
function lireStatut(valeur: string | null): Statut | "" {
  return valeur !== null && Object.hasOwn(STATUTS, valeur)
    ? (valeur as Statut)
    : "";
}

export default function LibraryPage() {
  // la liste des livres
  const [books, setBooks] = useState<Book[]>([]);
  // Nombre total de livres
  const [stats, setStats] = useState<Stats | null>(null);
  // L'onglet choisi est rangé dans l'adresse (/bibliotheque?statut=lu), pas dans un useState :
  // un lien de l'accueil peut ainsi ouvrir directement le bon onglet. "" = Tous
  const [searchParams, setSearchParams] = useSearchParams();
  const status = lireStatut(searchParams.get("statut"));

  // Clic sur un onglet : on change l'adresse, et la page se réaffiche avec le nouveau statut.
  // replace: true : remplace l'adresse au lieu d'en ajouter une à l'historique,
  // ainsi le bouton « Retour » du navigateur ramène à la page d'avant, pas à l'onglet d'avant
  function changerStatut(nouveau: Statut | "") {
    setSearchParams(nouveau ? { statut: nouveau } : {}, { replace: true });
  }
  // Chargement en cours
  const [loading, setLoading] = useState(true);
  // Les erreurs
  const [error, setError] = useState<string | null>(null);
  // Barre de recherche
  const [q, setQ] = useState("");
  // Référence vers le champ de recherche (l'élément <input> du DOM), pour lui redonner le focus
  const champRecherche = useRef<HTMLInputElement>(null);

  // Vide la recherche et remet le curseur dans le champ :
  // le bouton « Effacer » disparaît, le focus clavier ne doit pas se perdre
  function effacerRecherche() {
    setQ("");
    champRecherche.current?.focus();
  }

  // à chaque changement de statut, se recharge automatiquement
  useEffect(() => {
    getBooks(status, q)
      .then((livres) => {
        setBooks(livres);
        setError(null); // le chargement a réussi : on retire l'ancien bandeau d'erreur
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, q]);

  // Les stats (total, compteurs par statut)
  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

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
      {/* Téléphone : onglets puis recherche, l'un sous l'autre. À partir de md (768 px) : sur une ligne */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        {/* Stats des livres */}
        {stats && (
          <StatutsTabs
            current={status}
            onChange={changerStatut}
            counts={stats.parStatut}
          />
        )}
        {/* Barre de recherche */}
        <div className="w-full md:w-96">
          <SearchBar ref={champRecherche} value={q} onChange={setQ} />
        </div>
      </div>
      {/* Erreur : un bandeau au-dessus de la grille, le reste de la page reste affiché */}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-control bg-danger-line px-4 py-3 text-sm text-danger"
        >
          Un problème est survenu : {error}
        </p>
      )}
      {/* Nombre de livres affichés (caché en cas d'erreur : il serait faux) */}
      {!error && (
        <p className="mt-6 mb-4 text-sm text-ink/70">
          {books.length} livre{books.length > 1 ? "s" : ""}
        </p>
      )}
      {/* Grille des livres (en cas d'erreur, pas de message « vide » trompeur) */}
      {error ? null : books.length === 0 ? (
        <EmptyState
          message={
            q ? `Aucun livre ne correspond à « ${q} »` : MESSAGES_VIDE[status]
          }
        >
          {/* Une sortie : vider la recherche fait réapparaître les livres */}
          {q && (
            <Button variant="secondary" onClick={effacerRecherche}>
              Effacer la recherche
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
