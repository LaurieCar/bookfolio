import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, BookOpen, CircleCheck, Trash2 } from "lucide-react";
import { deleteBook, getBook, updateBook } from "../api";
import { couleurCouverture, GENRES, urlCouverture } from "../constants";
import type { Book, Genre, Statut } from "../types";
import ButtonLink from "../components/ui/ButtonLink";
import Card from "../components/ui/Card";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import StatusButton from "../components/StatusButtons";
import Resume from "../components/Resume";
import DatesLecture from "../components/DatesLecture";
import StarRating from "../components/StarRating";
import Button from "../components/ui/Button";
import Select from "../components/ui/Select";
import Textarea from "../components/ui/Textarea";

export default function BookDetailPage() {
  const { id } = useParams();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // erreurs des actions, affichées sous le bouton concerné (au lieu d'alert)
  const [erreurStatut, setErreurStatut] = useState<string | null>(null);
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(
    null,
  );
  const [erreurNote, setErreurNote] = useState<string | null>(null);
  const [erreurGenre, setErreurGenre] = useState<string | null>(null);

  // « Mon avis » : le texte tapé, l'envoi en cours, le message « Enregistré » et l'erreur
  const [avis, setAvis] = useState("");
  const [envoiAvis, setEnvoiAvis] = useState(false);
  const [enregistre, setEnregistre] = useState(false);
  const [erreurAvis, setErreurAvis] = useState<string | null>(null);

  const navigate = useNavigate();

  // chargement du livre
  useEffect(() => {
    if (!id) return;
    getBook(id)
      .then((livre) => {
        setBook(livre);
        // La zone de texte part de l'avis déjà enregistré
        // ?? "" : un textarea ne peut pas recevoir null
        setAvis(livre.review ?? "");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // « Enregistré » disparaît au bout de 3 secondes.
  // La fonction renvoyée (le « nettoyage ») annule le minuteur si on quitte la page avant
  useEffect(() => {
    if (!enregistre) return;
    const minuteur = setTimeout(() => setEnregistre(false), 3000);
    return () => clearTimeout(minuteur);
  }, [enregistre]);

  // lien de retour
  const lienRetour = (
    <Link
      to="/bibliotheque"
      className="text-ink/70 flex w-fit items-center gap-2 font-bold rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Retour à ma bibliothèque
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

  // Envoie le nouveau statut du livre et affiche le livre mis à jour
  function changerStatut(nouveau: Statut) {
    setErreurStatut(null); // on efface l'ancienne erreur avant de réessayer
    updateBook(book!.id, { status: nouveau })
      .then(setBook)
      .catch((err: Error) => setErreurStatut(err.message));
  }

  // Enregistre la note dès le clic (null = note retirée)
  function changerNote(note: number | null) {
    setErreurNote(null);
    updateBook(book!.id, { rating: note })
      .then(setBook)
      .catch((err: Error) => setErreurNote(err.message));
  }

  // Enregistre la catégorie dès qu'on change le menu.
  // Un <select> donne toujours du texte : "" (l'option « Non classé ») devient null
  function changerGenre(valeur: string) {
    setErreurGenre(null);
    const genre = valeur === "" ? null : (valeur as Genre);
    updateBook(book!.id, { genre })
      .then(setBook)
      .catch((err: Error) => setErreurGenre(err.message));
  }

  // Enregistre une date de lecture, par exemple { finished_at: "2026-11-29" }.
  // On renvoie la promesse : DatesLecture affiche l'erreur s'il y en a une (date refusée…)
  function enregistrerDates(changements: Partial<Book>) {
    return updateBook(book!.id, changements).then(setBook);
  }

  // Enregistre l'avis (un avis vide est enregistré comme « pas d'avis » : null)
  function enregistrerAvis() {
    if (envoiAvis) return; // un envoi est déjà en cours : on ignore ce clic
    setEnvoiAvis(true);
    setErreurAvis(null);
    setEnregistre(false);
    updateBook(book!.id, { review: avis.trim() || null })
      .then((livre) => {
        setBook(livre);
        setAvis(livre.review ?? "");
        setEnregistre(true);
      })
      .catch((err: Error) => setErreurAvis(err.message))
      .finally(() => setEnvoiAvis(false));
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
            {/* Résumé */}
            <div className="space-y-2">
              <h2 className="font-heading text-lg font-semibold">Résumé</h2>
              {book.description ? (
                <Resume texte={book.description} />
              ) : (
                <p className="max-w-xl leading-relaxed">
                  Pas de résumé disponible pour le moment.
                </p>
              )}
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
              {/* Dates de lecture (étape 14) : remplies par le serveur quand le statut change,
                  modifiables ici. Rien pour un livre « À lire » (pas encore commencé) */}
              {book.status !== "a_lire" && (
                <DatesLecture book={book} onEnregistrer={enregistrerDates} />
              )}
            </div>
            {/* Catégorie (étape 13.2) : remplace les pastilles de Google.
                Juste sous le statut : sa place ne bouge pas quand « Ma note » apparaît ou disparaît.
                value : la catégorie du livre, ou "" pour « Non classé » (un <select> ne prend pas null).
                Si l'enregistrement échoue, book ne change pas et le menu revient tout seul à l'ancienne valeur */}
            <div className="space-y-2">
              <Select
                label="Catégorie"
                value={book.genre ?? ""}
                onChange={(e) => changerGenre(e.target.value)}
                className="w-full sm:w-72"
              >
                <option value="">Non classé</option>
                {/* Une option par catégorie, avec les libellés de constants.ts */}
                {Object.entries(GENRES).map(([valeur, label]) => (
                  <option key={valeur} value={valeur}>
                    {label}
                  </option>
                ))}
              </Select>
              {erreurGenre && (
                <p role="alert" className="text-sm text-danger">
                  La catégorie n'a pas pu être enregistrée : {erreurGenre}
                </p>
              )}
            </div>
            {/* Ma note : seulement pour un livre lu (décidé le 30/11) */}
            {book.status === "lu" && (
              <div className="space-y-3">
                <p id="note-titre" className="text-sm font-semibold">
                  Ma note :{" "}
                  {book.rating ? `${book.rating} sur 5` : "pas encore notée"}
                </p>
                <StarRating
                  value={book.rating}
                  onChange={changerNote}
                  labelledBy="note-titre"
                />
                {erreurNote && (
                  <p role="alert" className="text-sm text-danger">
                    La note n'a pas pu être enregistrée : {erreurNote}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* 2ᵉ carte : Mon avis, puis Supprimer (à gauche) et Enregistrer (à droite) */}
      <Card className="p-6 md:p-10 space-y-4">
        <h2
          id="avis-titre"
          className="font-heading text-2xl font-semibold"
        >
          Mon avis
        </h2>
        {/* aria-labelledby : le titre « Mon avis » sert de libellé à la zone de texte */}
        <Textarea
          aria-labelledby="avis-titre"
          placeholder="Ce que tu as pensé de ce livre…"
          value={avis}
          onChange={(e) => setAvis(e.target.value)}
        />
        {erreurAvis && (
          <p role="alert" className="text-sm text-danger">
            L'avis n'a pas pu être enregistré : {erreurAvis}
          </p>
        )}
        {/* Téléphone : flex-col-reverse empile les boutons en commençant par le dernier,
            donc Enregistrer (l'action principale) au-dessus et Supprimer en dessous.
            À partir de sm (640 px) : sur une ligne, Supprimer à gauche, Enregistrer à droite */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={supprimer}
            className="inline-flex h-[46px] items-center justify-center gap-2 px-5 rounded-control border border-danger-line bg-white text-danger font-medium cursor-pointer hover:bg-danger hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Trash2 size={16} aria-hidden="true" />
            Supprimer le livre
          </button>
          <div className="flex items-center">
            {/* role="status" : le lecteur d'écran lit « Enregistré » quand il apparaît.
                Le <p> est toujours là (vide sinon) pour que l'annonce marche à coup sûr.
                mr-3 seulement quand il est rempli : vide, il ne doit pas décaler le bouton */}
            <p
              role="status"
              className={`flex items-center gap-1 text-sm font-medium text-lu-text ${enregistre ? "mr-3" : ""}`}
            >
              {enregistre && (
                <>
                  <CircleCheck size={16} aria-hidden="true" />
                  Enregistré
                </>
              )}
            </p>
            {/* aria-disabled et pas disabled : un bouton disabled perd le focus clavier
                (il retombait en haut de la page). Le lecteur d'écran l'annonce quand même
                « indisponible » pendant l'envoi, et enregistrerAvis ignore le clic.
                flex-1 : sur téléphone, le bouton prend la largeur restante */}
            <Button
              onClick={enregistrerAvis}
              aria-disabled={envoiAvis}
              className="flex-1 sm:flex-none"
            >
              Enregistrer
            </Button>
          </div>
        </div>
        {erreurSuppression && (
          <p role="alert" className="text-sm text-danger">
            Le livre n'a pas pu être supprimé : {erreurSuppression}
          </p>
        )}
      </Card>
    </div>
  );
}
