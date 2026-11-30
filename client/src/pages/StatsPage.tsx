import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getStats } from "../api";
import { STATUTS } from "../constants";
import type { Stats } from "../types";
import Card from "../components/ui/Card";
import ButtonLink from "../components/ui/ButtonLink";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import StatCard from "../components/StatCard";

// « 1 livre », « 3 livres » (et « 0 livre », comme on le dit en français)
function livres(nombre: number): string {
  return nombre > 1 ? "livres" : "livre";
}

// Un nombre écrit à la française : 1968 → « 1 968 », 4.3 → « 4,3 »
// toLocaleString sépare les milliers par une espace fine (code \u202f), presque invisible à l'écran :
// on la remplace par une espace insécable normale (code \u00a0), comme sur la maquette
function nombreFr(nombre: number): string {
  return nombre.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Un seul appel au chargement de la page
  useEffect(() => {
    getStats()
      .then(setStats)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // <>…</> (un fragment) : renvoie le titre de l'onglet et le Loader sans ajouter de div.
  // Ainsi l'onglet affiche « Statistiques » dès le début, même pendant le chargement
  if (loading)
    return (
      <>
        <title>Statistiques · BookFolio</title>
        <Loader />
      </>
    );

  // Les 6 compteurs, dans l'ordre de la maquette.
  // classes : les couleurs du statut (les mêmes que les badges) ; absent = carte blanche
  const compteurs = stats
    ? [
        {
          label: "Total",
          valeur: nombreFr(stats.total),
          legende: livres(stats.total),
        },
        {
          label: "À lire",
          valeur: nombreFr(stats.parStatut.a_lire),
          legende: livres(stats.parStatut.a_lire),
          classes: STATUTS.a_lire.classes,
        },
        {
          label: "En cours",
          valeur: nombreFr(stats.parStatut.en_cours),
          legende: livres(stats.parStatut.en_cours),
          classes: STATUTS.en_cours.classes,
        },
        {
          label: "Lus",
          valeur: nombreFr(stats.parStatut.lu),
          legende: livres(stats.parStatut.lu),
          classes: STATUTS.lu.classes,
        },
        {
          label: "Pages lues",
          valeur: nombreFr(stats.pagesLues),
          legende: "sur les livres lus",
        },
        {
          label: "Note moyenne",
          // Aucune note : un tiret, et pas d'étoile
          valeur:
            stats.noteMoyenne === null ? "–" : nombreFr(stats.noteMoyenne),
          legende: stats.noteMoyenne === null ? "pas encore de note" : "sur 5",
          icone:
            stats.noteMoyenne === null ? undefined : (
              <Star
                size={24}
                aria-hidden="true"
                fill="currentColor"
                className="text-peach"
              />
            ),
        },
      ]
    : [];

  // Le premier auteur du top a le plus de livres (le serveur trie avec ORDER BY total DESC) :
  // sa barre est pleine, les autres sont proportionnelles
  const max = stats?.topAuteurs[0]?.total ?? 1;

  return (
    <div>
      {/* React 19 place ce <title> dans le <head> */}
      <title>Statistiques · BookFolio</title>
      <h1 className="font-heading text-2xl md:text-title font-bold leading-tight">
        Statistiques
      </h1>
      <p className="mt-1 text-ink/70">Ta bibliothèque en quelques chiffres.</p>

      {/* Erreur : même bandeau que les autres pages, annoncé par le lecteur d'écran */}
      {error && (
        <p
          role="alert"
          className="mt-8 rounded-control bg-danger-line px-4 py-3 text-sm text-danger"
        >
          Un problème est survenu : {error}
        </p>
      )}

      {/* Bibliothèque vide : pas de compteurs à zéro, mais une invitation à ajouter un livre */}
      {stats && stats.total === 0 && (
        <EmptyState message="Pas encore de statistiques : ajoute ton premier livre ! 📊">
          <ButtonLink to="/ajouter">+ Ajouter un livre</ButtonLink>
        </EmptyState>
      )}

      {stats && stats.total > 0 && (
        <>
          {/* Les 6 compteurs : 2 colonnes sur téléphone, 3 sur tablette, 6 sur ordinateur */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {compteurs.map((compteur) => (
              <StatCard key={compteur.label} {...compteur} />
            ))}
          </div>

          {/* Top 5 des auteurs lus */}
          <Card className="mt-8 p-6 md:p-8">
            {/* Téléphone : 20 px, pour rester plus petit que le h1 (24 px). À partir de md : 24 px */}
            <h2 className="font-heading text-xl md:text-2xl font-semibold">
              Top 5 des auteurs lus
            </h2>
            <p className="mt-1 text-sm text-ink/70">
              Nombre de livres lus par auteur
            </p>

            {stats.topAuteurs.length === 0 ? (
              <p className="mt-6 text-ink/70">
                Termine un livre pour voir ici tes auteurs préférés.
              </p>
            ) : (
              // <ol> : une liste numérotée, car c'est un classement.
              // role="list" : sans numéros visibles, Safari (VoiceOver) ne l'annoncerait plus comme une liste
              <ol role="list" className="mt-5 space-y-2">
                {stats.topAuteurs.map((auteur) => (
                  // Téléphone : nom et valeur sur une ligne, barre en dessous (flex-wrap + order).
                  // À partir de sm (640 px) : nom | barre | valeur sur une seule ligne
                  <li
                    key={auteur.authors}
                    className="flex flex-wrap items-center gap-x-6 gap-y-1"
                  >
                    {/* title : si le nom est coupé (« … »), il s'affiche en entier au survol */}
                    <span
                      title={auteur.authors}
                      className="flex-1 sm:flex-none sm:w-54 truncate font-semibold"
                    >
                      {auteur.authors}
                    </span>
                    {/* La barre est décorative (aria-hidden) : la valeur est écrite juste à côté.
                        style : la largeur est calculée, une classe Tailwind ne pourrait pas la connaître */}
                    <div
                      aria-hidden="true"
                      className="order-last sm:order-none w-full sm:w-auto sm:flex-1 h-3 rounded-full bg-muted"
                    >
                      <div
                        className="h-3 rounded-full bg-sage"
                        style={{ width: `${(auteur.total / max) * 100}%` }}
                      />
                    </div>
                    <span className="sm:w-20 text-right font-semibold">
                      {auteur.total} {livres(auteur.total)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
