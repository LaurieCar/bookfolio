import type { Genre, Statut } from "./types.ts";

// Le prénom affiché sur l'accueil (« Bonjour Laurie ») : l'appli n'a pas de comptes
export const PRENOM = "Laurie";

// Associe chaque statut à un libellé et à des couleurs Tailwind.
// Record<Statut, ...> : TypeScript vérifie qu'il y a bien les 3 statuts, ni plus ni moins
export const STATUTS: Record<Statut, { label: string; classes: string }> = {
  a_lire: { label: "À lire", classes: "bg-a-lire text-a-lire-text" },
  en_cours: { label: "En cours", classes: "bg-en-cours text-en-cours-text" },
  lu: { label: "Lu", classes: "bg-lu text-lu-text" },
};

// Le libellé affiché pour chaque catégorie (la clé est ce qui est stocké en base).
// Record<Genre, string> : TypeScript vérifie qu'il y a bien les 14 catégories, ni plus ni moins.
// L'ordre d'écriture est l'ordre des menus
export const GENRES: Record<Genre, string> = {
  roman: "Roman",
  classique: "Classique",
  science_fiction: "Science-fiction",
  fantasy: "Fantasy",
  policier: "Policier",
  thriller: "Thriller",
  horreur: "Horreur / Fantastique",
  jeunesse: "Jeunesse",
  bd: "BD / Manga",
  biographie: "Biographie / Témoignage",
  histoire: "Histoire",
  developpement_perso: "Développement personnel",
  poesie_theatre: "Poésie / Théâtre",
  autre: "Autre",
};

// Fond + texte de chaque couverture par défaut
const COUVERTURES = [
  "bg-primary text-white",
  "bg-peach text-ink",
  "bg-violet text-white",
  "bg-sage-dark text-white",
  "bg-sand text-ink",
  "bg-sage-light text-ink",
  "bg-lavender-light text-ink",
];

// Choisit la couleur d'un livre à partir de son id
export function couleurCouverture(id: number): string {
  return COUVERTURES[id % COUVERTURES.length];
}

// Adresse d'une couverture Google sans l'effet « coin de page corné » (edge=curl).
// largeur (facultatif) : demande à Google une image plus grande, ex. 600 px pour la fiche.
export function urlCouverture(url: string, largeur?: number): string {
  const propre = url.replace("&edge=curl", "");
  return largeur ? `${propre}&fife=w${largeur}` : propre;
}

// Messages affichés si onglet vide
export const MESSAGES_VIDE: Record<Statut | "", string> = {
  "": "Ta bibliothèque est vide pour l'instant. Ajoute ton premier livre ! 📚",
  a_lire: "Ta pile à lire est vide pour l'instant",
  en_cours: "Aucune lecture en cours pour l'instant",
  lu: "Pas encore de livre terminé. Ça viendra !",
};
