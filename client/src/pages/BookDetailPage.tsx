import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, BookOpen, Trash2 } from "lucide-react";
import { deleteBook, getBook, updateBook } from "../api";
import { couleurCouverture, urlCouverture } from "../constants";
import type { Book, Statut } from "../types";
import Badge from "../components/ui/Badge";
import ButtonLink from "../components/ui/ButtonLink";
import Card from "../components/ui/Card";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import StatusButton from "../components/StatusButtons";

export default function BookDetailPage() {
  // id du livre
  const { id } = useParams();

  // states
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // erreurs des actions, affichées sous le bouton concerné (au lieu d'alert)
  const [erreurStatut, setErreurStatut] = useState<string | null>(null);
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(
    null,
  );

  // useNavigate
  const navigate = useNavigate();

  // chargement du livre
  useEffect(() => {
    if (!id) return;
    getBook(id)
      .then(setBook)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // lien de retour
  const lienRetour = (
    <Link
      to="/bibliotheque"
      className="text-ink/70 flex w-fit items-center gap-2 font-bold rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Retour à la bibliothèque
    </Link>
  );

  if (loading) return <Loader />;

  // livre introuvable ou erreur
  if (error || !book) {
    const introuvable = error === "Livre introuvable";
    const titre = introuvable ? "Livre introuvable" : "Oups, un problème";
    return (
      <Card className="p-10 max-w-xl mx-auto text-center space-y-4">
        <title>{`${titre} · BookFolio`}</title>
        <h1 className="font-heading text-2xl font-bold">{titre}</h1>
        <p className="text-ink/70">
          {introuvable
            ? "Ce livre n'est pas (ou plus) dans ta bibliothèque."
            : `Le livre n'a pas pu être chargé : ${error}`}
        </p>
        <ButtonLink to="/bibliotheque">Retour à ma bibliothèque</ButtonLink>
      </Card>
    );
  }

  // infos du livre (annee, pages, ISBN)
  // .filter() garde seulement les infos connues : pas de case avec « - »
  const infos = [
    { label: "Année", valeur: book.published_date?.slice(0, 4) },
    { label: "Pages", valeur: book.page_count },
    { label: "ISBN", valeur: book.isbn },
  ].filter((info) => info.valeur);

  // Catégories des livres : renvoie un tableau
  const categories = book.categories ? book.categories.split(", ") : [];

  // Envoie le nouveau statut du livre et affiche le livre mis à jour
  function changerStatut(nouveau: Statut) {
    setErreurStatut(null); // on efface l'ancienne erreur avant de réessayer
    updateBook(book!.id, { status: nouveau })
      .then(setBook)
      .catch((err: Error) => setErreurStatut(err.message));
  }

  // suppression d'un livre
  function supprimer() {
    if (!window.confirm(`Supprimer « ${book!.title} » de ta bibliothèque ?`))
      return;
    setErreurSuppression(null);
    deleteBook(book!.id)
      .then(() => navigate("/bibliotheque"))
      .catch((err: Error) => setErreurSuppression(err.message));
  }

  return (
    <div className="space-y-6">
      {/* React 19 place ce <title> dans le <head> : l'onglet affiche le livre */}
      <title>{`${book.title} · BookFolio`}</title>
      {lienRetour}

      {/* Grande carte */}
      <Card className="p-6 md:p-10 relative overflow-hidden">
        {/* Téléphone : colonnes empilées. À partir de md (768 px) : côte à côte */}
        <div className="flex flex-col md:flex-row gap-8 md:gap-12">
          {/* Colonne de gauche : Couverture */}
          <div className="w-48 mx-auto md:w-64 md:mx-0 shrink-0 relative">
            <div
              className="hidden md:block absolute -left-32 top-96 w-96 h-96 rounded-full bg-peach-pale"
              aria-hidden="true"
            ></div>
            {/* Couverture */}
            {book.cover_url ? (
              <img
                src={urlCouverture(book.cover_url, 600)} // grande image google
                alt={`Couverture de ${book.title}`}
                className="relative aspect-2/3 w-full object-cover rounded-card shadow-2xl"
              />
            ) : (
              // aria-hidden : couverture décorative, le titre et l'auteur sont déjà lus juste à côté
              <div
                aria-hidden="true"
                className={`relative aspect-2/3 w-full rounded-card shadow-2xl flex flex-col p-6 ${couleurCouverture(book.id)}`}
              >
                <BookOpen size={24} aria-hidden="true" />
                <p className="flex-1 flex items-center font-heading text-title font-bold leading-tight">
                  {book.title}
                </p>
                <p className="text-sm">{book.authors || "Auteur inconnu"}</p>
              </div>
            )}
          </div>

          {/* Colonne de droite : infos du livre */}
          <div className="flex-1 min-w-0 space-y-6">
            <div className="space-y-2">
              <StatusBadge status={book.status} />
              <h1 className="font-heading text-2xl md:text-title font-bold leading-tight">
                {book.title}
              </h1>
              <p className="text-lg text-ink/70">
                {book.authors || "Auteur inconnu"}
              </p>
            </div>
            {/* Infos : la grille n'apparaît que s'il y a au moins une info */}
            {infos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {infos.map((info) => (
                  <div
                    key={info.label}
                    className="bg-cream rounded-control px-4 py-3"
                  >
                    <p className="text-xs text-ink/70">{info.label}</p>
                    <p className="font-heading font-semibold">{info.valeur}</p>
                  </div>
                ))}
              </div>
            )}
            {/* Catégories : la ligne n'apparaît que si le livre en a */}
            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-2 text-sm font-semibold">Catégories</p>
                {categories.map((categorie) => (
                  <Badge key={categorie} className="bg-muted text-ink">
                    {categorie}
                  </Badge>
                ))}
              </div>
            )}
            {/* Résumé */}
            <div className="space-y-2">
              <h2 className="font-heading text-lg font-semibold">Résumé</h2>
              <p className="max-w-xl leading-relaxed">
                {book.description || "Pas de résumé disponible pour le moment"}
              </p>
            </div>
            {/* Mise à jour du statut */}
            <hr className="border-muted" />
            <div className="space-y-3">
              <p id="statut-titre" className="text-sm font-semibold">
                Statut de lecture
              </p>
              <StatusButton
                current={book.status}
                onChange={changerStatut}
                labelledBy="statut-titre"
              />
              {/* role="alert" : le lecteur d'écran lit le message dès qu'il apparaît */}
              {erreurStatut && (
                <p role="alert" className="text-sm text-danger">
                  Le statut n'a pas pu être changé : {erreurStatut}
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-10 space-y-3">
        <button
          type="button"
          onClick={supprimer}
          className="inline-flex h-[46px] items-center gap-2 px-5 rounded-control border border-danger-line bg-white text-danger font-medium cursor-pointer hover:bg-danger hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Trash2 size={16} aria-hidden="true" />
          Supprimer le livre
        </button>
        {erreurSuppression && (
          <p role="alert" className="text-sm text-danger">
            Le livre n'a pas pu être supprimé : {erreurSuppression}
          </p>
        )}
      </Card>
    </div>
  );
}
