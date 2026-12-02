import { Router } from "express";
import Database from "better-sqlite3";
import db from "../db.ts";
import type { Book, Genre } from "../types.ts";

const router = Router();

const STATUTS: string[] = ["a_lire", "en_cours", "lu"];

// Les catégories acceptées par le PUT.
// Genre[] : TypeScript refuse une faute de frappe (« polcier ») ; mais il ne vérifie pas
// qu'on n'en a oublié aucune : si on ajoute un genre dans types.ts, l'ajouter ici aussi
const GENRES: Genre[] = [
  "roman",
  "classique",
  "science_fiction",
  "fantasy",
  "policier",
  "thriller",
  "horreur",
  "jeunesse",
  "bd",
  "biographie",
  "histoire",
  "developpement_perso",
  "poesie_theatre",
  "autre",
];

// GET /api/books : lister (avec des filtres)
// ?status=lu  ?q=texte  ?genre=policier (ou ?genre=aucun pour les « Non classé »)  ?auteur=Annie Ernaux
router.get("/", (req, res) => {
  const { status, q, genre, auteur } = req.query;

  let sql = "SELECT * FROM books WHERE 1=1"; // « 1=1 » est une astuce pour ajouter des AND facilement
  const params: string[] = [];

  if (typeof status === "string") {
    sql += " AND status = ?";
    params.push(status);
  }
  if (typeof q === "string") {
    sql += " AND (title LIKE ? OR authors LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }
  if (genre === "aucun") {
    // « Non classé » : on cherche une valeur vide. En SQL, « = NULL » ne marche jamais, il faut IS NULL
    sql += " AND genre IS NULL";
  } else if (typeof genre === "string") {
    sql += " AND genre = ?";
    params.push(genre);
  }
  if (typeof auteur === "string") {
    // authors contient parfois plusieurs noms : "Terry Pratchett, Neil Gaiman".
    // || colle des textes : on entoure authors de virgules (", Terry Pratchett, Neil Gaiman, ")
    // et on cherche le nom complet entre deux virgules (", Neil Gaiman, ").
    // Ainsi « Neil Gaiman » trouve le livre, mais « Gaiman » seul ou « Hugo » dans « Hugo Pratt » non
    sql += " AND (', ' || authors || ', ') LIKE ?";
    params.push(`%, ${auteur}, %`);
  }
  sql += " ORDER BY updated_at DESC";

  const books = db.prepare(sql).all(...params) as Book[];
  res.json(books);
});

// GET /api/books/auteurs : tous les auteurs de ma bibliothèque, un par nom, triés (pour le menu « Auteur »)
// ⚠️ Doit rester AVANT la route /:id : Express teste les routes dans l'ordre d'écriture,
// et /:id accepterait « auteurs » comme un id (→ « Livre introuvable »)
router.get("/auteurs", (req, res) => {
  const lignes = db
    .prepare("SELECT authors FROM books WHERE authors IS NOT NULL AND authors <> ''")
    .all() as { authors: string }[];

  // Un Set ne garde chaque valeur qu'une fois : Annie Ernaux, auteur de 3 livres, n'apparaît qu'une fois
  const auteurs = new Set<string>();
  for (const ligne of lignes) {
    // "Terry Pratchett, Neil Gaiman" → 2 auteurs séparés
    for (const nom of ligne.authors.split(", ")) {
      auteurs.add(nom.trim());
    }
  }

  // [...auteurs] transforme le Set en tableau.
  // localeCompare(…, "fr") trie à la française : « Émile » se range avec les E, pas après le Z
  res.json([...auteurs].sort((a, b) => a.localeCompare(b, "fr")));
});

// GET /api/books/:id : détail d'un livre
router.get("/:id", (req, res) => {
  const book = db
    .prepare("SELECT * FROM books WHERE id = ?")
    .get(req.params.id) as Book | undefined;
  if (!book) return res.status(404).json({ error: "Livre introuvable" });
  res.json(book);
});

// POST /api/books : ajouter un livre
router.post("/", (req, res) => {
  const {
    google_id,
    title,
    authors,
    description,
    cover_url,
    page_count,
    published_date,
    isbn,
    categories,
    status = "a_lire",
    genre = null, // facultatif : choisi sur la page Ajouter, sinon « Non classé »
  } = req.body as Partial<Book>;

  // si titre manquant ou avec que des espaces
  if (!title || title.trim() === "")
    return res.status(400).json({ error: "Le titre est obligatoire" });

  // si mauvais statut du livre
  if (!STATUTS.includes(status))
    return res.status(400).json({ error: "Statut invalide" });

  // si mauvaise catégorie (même règle que le PUT : une clé de GENRES, ou null)
  if (genre !== null && !GENRES.includes(genre))
    return res.status(400).json({ error: "Catégorie invalide" });

  const insert = db.prepare(`
    INSERT INTO books (
      google_id, title, authors, description, cover_url,
      page_count, published_date, isbn, categories, status, genre
    )
    VALUES (
      @google_id, @title, @authors, @description, @cover_url,
      @page_count, @published_date, @isbn, @categories, @status, @genre
    )
  `);

  try {
    const result = insert.run({
      google_id: google_id ?? null,
      title: title,
      authors: authors ?? null,
      description: description ?? null,
      cover_url: cover_url ?? null,
      page_count: page_count ?? null,
      published_date: published_date ?? null,
      isbn: isbn ?? null,
      categories: categories ?? null,
      status: status,
      genre: genre,
    });

    // on relit le livre créé pour le renvoyer au client
    const book = db
      .prepare("SELECT * FROM books WHERE id = ?")
      .get(result.lastInsertRowid) as Book;
    res.status(201).json(book);
  } catch (error) {
    // doublon de google_id, insert échoue
    if (
      error instanceof Database.SqliteError &&
      error.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return res
        .status(409)
        .json({ error: "Ce livre est déjà dans ta bibliothèque" });
    }
    throw error; // autre erreur : le gestionnaire d'erreurs de index.ts répond 500
  }
});

// PUT /api/books/:id : modifier un livre
router.put("/:id", (req, res) => {
  // récupérer un livre existant
  const existant = db
    .prepare("SELECT * FROM books WHERE id = ?")
    .get(req.params.id) as Book | undefined;
  if (!existant) return res.status(404).json({ error: "Livre introuvable" });

  // Fusionner
  const update: Book = { ...existant, ...(req.body as Partial<Book>) };

  // validation statut
  if (!STATUTS.includes(update.status))
    return res.status(400).json({ error: "Statut invalide" });

  // validation note
  const noteValide =
    update.rating === null ||
    (Number.isInteger(update.rating) &&
      update.rating >= 1 &&
      update.rating <= 5);

  if (!noteValide)
    return res
      .status(400)
      .json({ error: "La note doit être comprise entre 1 et 5" });

  // validation catégorie : une des clés de GENRES, ou null (« Non classé »)
  const genreValide = update.genre === null || GENRES.includes(update.genre);
  if (!genreValide)
    return res.status(400).json({ error: "Catégorie invalide" });

  // UPDATE de la requete
  db.prepare(
    `
        UPDATE books
        SET status = @status,
        rating = @rating,
        review = @review,
        genre = @genre,
        updated_at = CURRENT_TIMESTAMP
        WHERE id = @id
        `,
  ).run({
    id: existant.id,
    status: update.status,
    rating: update.rating,
    review: update.review,
    genre: update.genre,
  });

  // réponse
  const book = db
    .prepare("SELECT * FROM books WHERE id = ?")
    .get(existant.id) as Book;
  res.json(book);
});

// DELETE /api/books/:id : supprimer un livre
router.delete("/:id", (req, res) => {
  const info = db.prepare("DELETE FROM books WHERE id = ?").run(req.params.id);
  if (info.changes === 0)
    return res.status(404).json({ error: "Livre introuvable" });
  res.status(204).end();
});

export default router;
