import { Router } from "express";
import type { ChampRecherche, InfosLivre } from "../types.ts";

const router = Router();
const API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

// La forme (simplifiée) d'un résultat Google Books : presque tout peut manquer
interface GoogleVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    pageCount?: number;
    publishedDate?: string;
    categories?: string[];
    industryIdentifiers?: { type: string; identifier: string }[];
    imageLinks?: { thumbnail?: string };
  };
}

// Transforme un résultat Google en objet simple
function simplifierLivre(item: GoogleVolume): InfosLivre {
  const info = item.volumeInfo || {};
  const isbn13 = (info.industryIdentifiers || []).find(
    (id) => id.type === "ISBN_13",
  );

  return {
    google_id: item.id,
    title: info.title || "Titre inconnu",
    authors: (info.authors || []).join(", "),
    description: info.description || "",
    // Google renvoie souvent http:// → on force https:// pour éviter les blocages
    cover_url:
      info.imageLinks?.thumbnail?.replace("http://", "https://") || null,
    page_count: info.pageCount || null,
    published_date: info.publishedDate || null,
    isbn: isbn13 ? isbn13.identifier : null,
    categories: (info.categories || []).join(", "),
  };
}

// Google Books renvoie parfois une erreur 503 passagère : on réessaie jusqu'à 3 fois
async function fetchAvecRetry(url: string, essais = 3): Promise<Response> {
  for (let i = 1; i < essais; i++) {
    const response = await fetch(url);
    // ok, ou erreur « définitive » (4xx) : on renvoie la réponse
    if (response.status < 500) return response;
    await new Promise((resolve) => setTimeout(resolve, 500)); // pause de 0,5 s
  }
  return fetch(url); // dernier essai : on renvoie la réponse quoi qu'il arrive
}

// L'opérateur Google Books à mettre devant chaque mot, selon le champ choisi
const OPERATEURS: Record<ChampRecherche, string> = {
  tout: "", // pas d'opérateur : Google cherche partout (titre, auteur, ISBN, résumé…)
  titre: "intitle:", // le mot doit être dans le titre
  auteur: "inauthor:", // le mot doit être dans le nom de l'auteur
};

// Le nombre de résultats demandés à Google à chaque fois.
// La doc annonce 40 au maximum, mais testé le 03/12 : Google n'en renvoie que 20, et avec 40
// les pages se chevauchent. Avec 20, elles s'enchaînent (167 livres de Stephen King en 10 pages).
// ⚠️ Le client compte aussi par 20 (PAR_PAGE dans AddBookPage.tsx) : changer les deux ensemble
const PAR_PAGE = 20;

// GET /api/search?q=...&champ=tout|titre|auteur&debut=20
// champ facultatif (« tout » par défaut) ; debut facultatif (0 par défaut) : le n° du 1ᵉʳ résultat voulu,
// pour le bouton « Voir plus de résultats » (0 = les 20 premiers, 20 = les 20 suivants…)
router.get("/", async (req, res) => {
  const q = req.query.q;
  if (typeof q !== "string" || q.trim() === "") {
    return res.status(400).json({ error: "Le paramètre q est obligatoire" });
  }

  const champ = req.query.champ ?? "tout";
  // On vérifie que champ est bien une des 3 clés de OPERATEURS.
  // Object.hasOwn plutôt que « in » : « in » accepte aussi les clés héritées comme « toString »
  if (typeof champ !== "string" || !Object.hasOwn(OPERATEURS, champ)) {
    return res
      .status(400)
      .json({ error: "Le paramètre champ doit valoir tout, titre ou auteur" });
  }
  const operateur = OPERATEURS[champ as ChampRecherche];

  // debut arrive comme du texte ("40") : Number le transforme en nombre.
  // Number.isInteger refuse "abc" (NaN) et "2.5" ; on refuse aussi les nombres négatifs
  const debut = Number(req.query.debut ?? 0);
  if (!Number.isInteger(debut) || debut < 0) {
    return res
      .status(400)
      .json({ error: "Le paramètre debut doit être un nombre entier positif" });
  }

  // L'opérateur devant chaque mot : « frank herbert » → « inauthor:frank inauthor:herbert »
  // (devant le premier mot seulement, Google ne l'appliquerait qu'à « frank »)
  const requete = q
    .trim()
    .split(/\s+/)
    .map((mot) => operateur + mot)
    .join(" ");

  const url =
    "https://www.googleapis.com/books/v1/volumes?printType=books" +
    // maxResults : combien de résultats ; startIndex : à partir duquel (0 = le 1ᵉʳ)
    `&maxResults=${PAR_PAGE}&startIndex=${debut}` +
    // langRestrict=fr : seulement les livres dont la langue est le français
    "&langRestrict=fr" +
    "&key=" +
    API_KEY +
    "&q=" +
    encodeURIComponent(requete);

  // Le message pour l'utilisatrice reste simple, quelle que soit la panne
  const erreurGoogle = {
    error:
      "La recherche Google Books ne répond pas pour le moment. Réessaie dans quelques instants.",
  };

  // fetch lance une erreur (au lieu de renvoyer une réponse) quand Google est
  // injoignable : pas d'internet, nom de domaine introuvable… On la rattrape ici,
  // sinon elle partirait dans le gestionnaire global de index.ts (500 « Erreur serveur »)
  let response: Response;
  try {
    response = await fetchAvecRetry(url);
  } catch (erreur) {
    console.error("Google Books injoignable :", erreur);
    return res.status(502).json(erreurGoogle);
  }

  if (!response.ok) {
    // Le détail de Google (quota, clé invalide…) va dans le terminal, pour moi
    const detail = await response.text();
    console.error("Google Books :", response.status, detail);
    return res.status(502).json(erreurGoogle);
  }

  const data = (await response.json()) as { items?: GoogleVolume[] };
  const livres = (data.items || []).map(simplifierLivre);
  res.json(livres);
});

export default router;
