import { useState } from "react";
import { Link } from "react-router";
import { CircleCheck, Library, Plus } from "lucide-react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import Select from "./ui/Select";
import { STATUTS, couleurCouverture, urlCouverture } from "../constants";
import type { InfosLivre, Statut } from "../types";

interface SearchResultProps {
  livre: InfosLivre; // le livre trouvé sur Google Books
  index: number; // sa position dans la liste (pour la couleur de la couverture)
  idExistant?: number; // l'id du livre s'il est déjà dans ma bibliothèque
  ajoute: boolean; // true s'il vient d'être ajouté pendant la visite
  onAjouter: (status: Statut) => Promise<void>; // fournie par la page
}

export default function SearchResult({
  livre,
  index,
  idExistant,
  ajoute,
  onAjouter,
}: SearchResultProps) {
  // Chaque résultat garde son propre choix de statut, son envoi et son erreur
  const [statut, setStatut] = useState<Statut>("a_lire");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // « Auteur · Année », sans le « · » s'il n'y a pas d'année
  const auteur = livre.authors || "Auteur inconnu";
  const annee = livre.published_date?.slice(0, 4);

  function ajouter() {
    setEnvoi(true);
    setErreur(null);
    onAjouter(statut)
      .catch((err: Error) => setErreur(err.message)) // ex. le 409 (doublon)
      .finally(() => setEnvoi(false));
  }

  return (
    <Card className="p-4 flex items-center gap-5">
      {/* Petite couverture : l'image, ou un bloc coloré avec le titre en bas */}
      {livre.cover_url ? (
        <img
          src={urlCouverture(livre.cover_url)}
          alt={`Couverture de ${livre.title}`}
          className="w-16 shrink-0 aspect-2/3 object-cover rounded-md shadow-card"
        />
      ) : (
        <div
          className={`w-16 shrink-0 aspect-2/3 rounded-md shadow-card flex items-end p-1.5 overflow-hidden ${couleurCouverture(index)}`}
        >
          {/* line-clamp-4 : 4 lignes max puis « … » ; break-words coupe les mots trop longs */}
          <p className="font-heading text-[10px] font-bold leading-tight line-clamp-4 break-words">
            {livre.title}
          </p>
        </div>
      )}

      {/* Titre et « Auteur · Année » (min-w-0 permet à truncate de couper) */}
      <div className="flex-1 min-w-0">
        <h3 className="font-heading text-lg font-semibold truncate">
          {livre.title}
        </h3>
        <p className="text-ink/70 truncate">
          {annee ? `${auteur} · ${annee}` : auteur}
        </p>
      </div>

      {/* À droite : un des 3 états */}
      {ajoute ? (
        <span className="inline-flex h-[42px] items-center gap-2 px-4 rounded-control bg-lu text-lu-text font-medium">
          <CircleCheck size={18} aria-hidden="true" />
          Ajouté !
        </span>
      ) : idExistant !== undefined ? (
        <div className="flex items-center gap-3 shrink-0">
          <span className="inline-flex h-[42px] items-center gap-2 px-4 rounded-control bg-muted text-sm">
            <Library size={18} aria-hidden="true" />
            Déjà dans ta bibliothèque
          </span>
          <Link
            to={`/livre/${idExistant}`}
            className="text-sm font-medium text-primary underline"
          >
            Voir la fiche
          </Link>
        </div>
      ) : (
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-end gap-3">
            <Select
              label="Statut"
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
            <Button onClick={ajouter} disabled={envoi}>
              <Plus size={18} aria-hidden="true" />
              Ajouter
            </Button>
          </div>
          {erreur && <p className="text-xs text-danger">{erreur}</p>}
        </div>
      )}
    </Card>
  );
}
