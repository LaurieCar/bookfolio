// Les 3 statuts possibles d'un livre
export type Statut = "a_lire" | "en_cours" | "lu";

// Les 14 catégories possibles d'un livre (choisies par moi, pas par Google).
// Les libellés affichés (« Policier », « BD / Manga »…) sont côté client, dans constants.ts
export type Genre =
  | "roman"
  | "classique"
  | "science_fiction"
  | "fantasy"
  | "policier"
  | "thriller"
  | "horreur"
  | "jeunesse"
  | "bd"
  | "biographie"
  | "histoire"
  | "developpement_perso"
  | "poesie_theatre"
  | "autre";

// Où chercher dans Google Books : partout, dans le titre ou dans l'auteur
export type ChampRecherche = "tout" | "titre" | "auteur";

// Les infos d'un livre, telles que renvoyées par /api/search
export interface InfosLivre {
  google_id: string | null;
  title: string;
  authors: string | null;
  description: string | null;
  cover_url: string | null;
  page_count: number | null;
  published_date: string | null;
  isbn: string | null;
  categories: string | null;
}

// Un livre de ma bibliothèque (une ligne de la table books) :
// les infos du livre + mes données perso + les colonnes automatiques
export interface Book extends InfosLivre {
  id: number;
  status: Statut;
  rating: number | null;
  review: string | null;
  genre: Genre | null; // null = « Non classé »
  started_at: string | null; // début de lecture, "2026-12-03" ; null = inconnu
  finished_at: string | null; // fin de lecture, "2026-12-03" ; null = inconnu
  created_at: string;
  updated_at: string;
}

// La réponse de GET /api/stats
export interface Stats {
  parStatut: Record<Statut, number>; // { a_lire: 12, en_cours: 2, lu: 34 }
  total: number;
  pagesLues: number;
  noteMoyenne: number | null; // null s'il n'y a encore aucune note
  topAuteurs: { authors: string; total: number }[];
}
