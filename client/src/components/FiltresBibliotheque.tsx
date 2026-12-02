import { GENRES } from "../constants";
import type { Genre } from "../types";
import Select from "./ui/Select";

// Le choix du menu « Catégorie » : une catégorie, "aucun" (« Non classé ») ou "" (« Toutes »)
export type ChoixGenre = Genre | "aucun" | "";

interface FiltresBibliothequeProps {
  genre: ChoixGenre;
  auteur: string; // "" = « Tous »
  auteurs: string[]; // les auteurs de ma bibliothèque, triés (GET /api/books/auteurs)
  onChangeGenre: (genre: ChoixGenre) => void;
  onChangeAuteur: (auteur: string) => void;
}

// Les 2 menus de filtres de Ma bibliothèque (étape 13.4).
// Le composant ne garde rien : la page lui donne les valeurs (rangées dans l'adresse)
// et il la prévient des changements
export default function FiltresBibliotheque({
  genre,
  auteur,
  auteurs,
  onChangeGenre,
  onChangeAuteur,
}: FiltresBibliothequeProps) {
  // Une adresse peut contenir un auteur absent de la liste (livre supprimé depuis, faute de frappe…).
  // On l'ajoute quand même au menu : sinon le <select> afficherait « Tous » alors que le filtre est actif
  const options =
    auteur && !auteurs.includes(auteur) ? [auteur, ...auteurs] : auteurs;

  return (
    // Côte à côte dès le téléphone (2 colonnes égales) : l'un sous l'autre, ils repoussaient
    // le premier livre en bas de l'écran. À partir de sm (640 px) : chacun garde sa largeur (sm:w-60)
    <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-4">
      <Select
        label="Catégorie"
        value={genre}
        onChange={(e) => onChangeGenre(e.target.value as ChoixGenre)}
        className="w-full sm:w-60"
      >
        <option value="">Toutes</option>
        <option value="aucun">Non classé</option>
        {/* Une option par catégorie, avec les libellés de constants.ts */}
        {Object.entries(GENRES).map(([valeur, label]) => (
          <option key={valeur} value={valeur}>
            {label}
          </option>
        ))}
      </Select>
      <Select
        label="Auteur"
        value={auteur}
        onChange={(e) => onChangeAuteur(e.target.value)}
        className="w-full sm:w-60"
      >
        <option value="">Tous</option>
        {options.map((nom) => (
          <option key={nom} value={nom}>
            {nom}
          </option>
        ))}
      </Select>
    </div>
  );
}
