import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CircleCheck, Library, Plus } from "lucide-react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import Select from "./ui/Select";
import MiniCouverture from "./MiniCouverture";
import { GENRES, STATUTS } from "../constants";
import type { Genre, InfosLivre, Statut } from "../types";

interface SearchResultProps {
  livre: InfosLivre; // le livre trouvé sur Google Books
  index: number; // sa position dans la liste (pour la couleur de la couverture)
  idExistant?: number; // l'id du livre s'il est déjà dans ma bibliothèque
  ajoute: boolean; // true s'il vient d'être ajouté pendant la visite
  // fournie par la page ; genre null = « Non classé »
  onAjouter: (status: Statut, genre: Genre | null) => Promise<void>;
}

export default function SearchResult({
  livre,
  index,
  idExistant,
  ajoute,
  onAjouter,
}: SearchResultProps) {
  // Chaque résultat garde son propre choix de statut et de catégorie, son envoi et son erreur
  const [statut, setStatut] = useState<Statut>("a_lire");
  // "" = « Non classé » (un <select> ne prend pas null) ; transformé en null à l'envoi
  const [genre, setGenre] = useState<Genre | "">("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Le bouton « Ajouter » disparaît après l'ajout : on donne le focus au message
  // « Ajouté ! » pour que le clavier ne se perde pas et que le lecteur d'écran le lise
  const messageAjoute = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ajoute) messageAjoute.current?.focus();
  }, [ajoute]);

  // « Auteur · Année », sans le « · » s'il n'y a pas d'année
  const auteur = livre.authors || "Auteur inconnu";
  const annee = livre.published_date?.slice(0, 4);

  function ajouter() {
    setEnvoi(true);
    setErreur(null);
    onAjouter(statut, genre || null)
      .catch((err: Error) => setErreur(err.message)) // ex. le 409 (doublon)
      .finally(() => setEnvoi(false));
  }

  return (
    // flex-wrap : sur téléphone, la zone de droite passe sous le titre au lieu de l'écraser
    <Card className="p-4 flex flex-wrap items-center gap-x-5 gap-y-3">
      {/* Petite couverture : l'image, ou un bloc coloré avec le titre en bas */}
      <MiniCouverture
        titre={livre.title}
        coverUrl={livre.cover_url}
        couleur={index}
      />

      {/* Titre et « Auteur · Année » (min-w-0 permet à truncate de couper) */}
      {/* basis-40 : le bloc garde au moins 160 px avant que la ligne ne se coupe */}
      <div className="flex-1 min-w-0 basis-40">
        {/* h2 : la page a un h1, on ne saute pas de niveau (le style ne change pas) */}
        <h2 className="font-heading text-lg font-semibold truncate">
          {livre.title}
        </h2>
        <p className="text-ink/70 truncate">
          {annee ? `${auteur} · ${annee}` : auteur}
        </p>
      </div>

      {/* À droite : un des 3 états. Téléphone : toute la largeur, sous le titre */}
      <div className="w-full sm:w-auto shrink-0">
        {ajoute ? (
          // tabIndex={-1} : le span peut recevoir le focus par le code (pas avec Tab)
          <span
            ref={messageAjoute}
            tabIndex={-1}
            className="inline-flex h-[42px] items-center gap-2 px-4 rounded-control bg-lu text-lu-text font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <CircleCheck size={18} aria-hidden="true" />
            Ajouté !
          </span>
        ) : idExistant !== undefined ? (
          <div className="flex items-center gap-3">
            <span className="inline-flex h-[42px] items-center gap-2 px-4 rounded-control bg-muted text-sm">
              <Library size={18} aria-hidden="true" />
              Déjà dans ta bibliothèque
            </span>
            <Link
              to={`/livre/${idExistant}`}
              aria-label={`Voir la fiche de « ${livre.title} »`}
              className="text-sm font-medium text-primary underline"
            >
              Voir la fiche
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-start sm:items-end gap-1">
            {/* flex-wrap : sur téléphone, le bouton passe à la ligne si les 2 menus prennent toute la largeur */}
            <div className="flex flex-wrap items-end gap-3">
              {/* aria-label : reprend le texte visible et nomme le livre (20 « Statut » sinon) */}
              <Select
                label="Statut"
                aria-label={`Statut de « ${livre.title} »`}
                value={statut}
                onChange={(e) => setStatut(e.target.value as Statut)}
                className="w-32"
              >
                {/* Une option par statut, avec les libellés de constants.ts */}
                {Object.entries(STATUTS).map(([valeur, { label }]) => (
                  <option key={valeur} value={valeur}>
                    {label}
                  </option>
                ))}
              </Select>
              {/* Catégorie (étape 13) : classer le livre dès l'ajout, sans passer par sa fiche */}
              <Select
                label="Catégorie"
                aria-label={`Catégorie de « ${livre.title} »`}
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre | "")}
                className="w-48"
              >
                <option value="">Non classé</option>
                {Object.entries(GENRES).map(([valeur, label]) => (
                  <option key={valeur} value={valeur}>
                    {label}
                  </option>
                ))}
              </Select>
              <Button
                onClick={ajouter}
                disabled={envoi}
                aria-label={`Ajouter « ${livre.title} »`}
              >
                <Plus size={18} aria-hidden="true" />
                Ajouter
              </Button>
            </div>
            {/* role="alert" : le lecteur d'écran lit l'erreur dès qu'elle apparaît (ex. livre en double) */}
            {erreur && (
              <p role="alert" className="text-xs text-danger">
                {erreur}
              </p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
