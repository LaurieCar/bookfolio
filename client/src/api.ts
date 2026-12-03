import type {
  Book,
  ChampRecherche,
  Genre,
  InfosLivre,
  Stats,
  Statut,
} from "./types.ts";

// Message affiché quand on n'arrive pas à joindre le serveur
const MESSAGE_INJOIGNABLE =
  "Impossible de joindre BookFolio pour le moment. Recharge la page dans quelques secondes.";

// Petite fonction utilitaire : fait le fetch, gère les erreurs et renvoie le JSON.
// <T> = le type de la réponse attendue, choisi à chaque appel (voir plus bas)
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    // fetch échoue sans réponse du tout (connexion coupée…)
    throw new Error(MESSAGE_INJOIGNABLE);
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    // 1. Le serveur a expliqué l'erreur ({ error: "..." }) : on garde son message
    if (data.error) throw new Error(data.error);
    // 2. Pas d'explication et 502/503/504 : le serveur Express est injoignable
    //    (arrêté ou en train de redémarrer), c'est le proxy de Vite qui répond
    if (res.status >= 502 && res.status <= 504) {
      throw new Error(MESSAGE_INJOIGNABLE);
    }
    // 3. Tout le reste
    throw new Error("Oups, quelque chose s'est mal passé. Réessaie dans un instant.");
  }
  if (res.status === 204) return undefined as T; // pas de contenu (DELETE)
  return res.json() as Promise<T>;
}

// champ : où chercher (« tout » par défaut, comme le serveur)
// debut : le n° du 1ᵉʳ résultat voulu (0 = les 20 premiers, 20 = les 20 suivants…)
export const searchGoogleBooks = (
  q: string,
  champ: ChampRecherche = "tout",
  debut = 0,
) => {
  // URLSearchParams encode les espaces et les accents à notre place.
  // String(debut) : URLSearchParams n'accepte que du texte
  const params = new URLSearchParams({ q, champ, debut: String(debut) });
  return request<InfosLivre[]>(`/api/search?${params}`);
};

// Les filtres en plus du statut et de la recherche (étape 13).
// genre : une catégorie, ou "aucun" pour les livres « Non classé »
export interface FiltresLivres {
  genre?: Genre | "aucun";
  auteur?: string;
}

export const getBooks = (
  status?: Statut | "",
  q?: string,
  filtres: FiltresLivres = {}, // facultatif : {} = aucun filtre en plus
) => {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (q) params.set("q", q);
  if (filtres.genre) params.set("genre", filtres.genre);
  if (filtres.auteur) params.set("auteur", filtres.auteur);
  return request<Book[]>(`/api/books?${params}`);
};

// Tous les auteurs de ma bibliothèque, triés (pour le menu « Auteur »)
export const getAuteurs = () => request<string[]>("/api/books/auteurs");

export const getBook = (id: number | string) =>
  request<Book>(`/api/books/${id}`);

// Le livre trouvé sur Google + le statut et la catégorie choisis (null = « Non classé »)
export const addBook = (
  book: InfosLivre & { status: Statut; genre: Genre | null },
) =>
  request<Book>("/api/books", { method: "POST", body: JSON.stringify(book) });

// Seulement les champs à changer, par exemple { rating: 4 }
export const updateBook = (id: number, changes: Partial<Book>) =>
  request<Book>(`/api/books/${id}`, {
    method: "PUT",
    body: JSON.stringify(changes),
  });

export const deleteBook = (id: number) =>
  request<void>(`/api/books/${id}`, { method: "DELETE" });

export const getStats = () => request<Stats>("/api/stats");
