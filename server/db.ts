import Database from "better-sqlite3";
import fs from "node:fs";

// On s'assure que le dossier data/ existe
fs.mkdirSync("data", { recursive: true });

// Ouvre (ou crée) la base de données.
// Le chemin vient de la variable d'environnement DB_PATH si elle existe, sinon c'est ma vraie base.
// Les tests mettent DB_PATH=":memory:" : une base vide, en mémoire, sans fichier, effacée à la fin
const db = new Database(process.env.DB_PATH ?? "data/bibliotheque.db");

// Crée la table si elle n'existe pas encore
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    google_id      TEXT UNIQUE,
    title          TEXT NOT NULL,
    authors        TEXT,
    description    TEXT,
    cover_url      TEXT,
    page_count     INTEGER,
    published_date TEXT,
    isbn           TEXT,
    categories     TEXT,
    status         TEXT NOT NULL DEFAULT 'a_lire'
                   CHECK (status IN ('a_lire', 'en_cours', 'lu')),
    rating         INTEGER CHECK (rating BETWEEN 1 AND 5),
    review         TEXT,
    created_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

// ───── Migrations : les colonnes ajoutées après la création de la table ─────
// CREATE TABLE IF NOT EXISTS ne touche pas une table qui existe déjà :
// pour ajouter une colonne à une base qui contient des livres, il faut ALTER TABLE.

// La liste des colonnes actuelles de la table books (une ligne par colonne, son nom dans « name »)
const colonnes = db.prepare("PRAGMA table_info(books)").all() as {
  name: string;
}[];

// genre (étape 13) : ma catégorie à moi (« policier »…), null = « Non classé ».
// On ne l'ajoute qu'une fois : au 2ᵉ démarrage, la colonne existe et SQLite refuserait de la recréer.
// Les livres déjà présents reçoivent null. Les valeurs autorisées sont vérifiées par le serveur (routes/books.ts)
if (!colonnes.some((colonne) => colonne.name === "genre")) {
  db.exec("ALTER TABLE books ADD COLUMN genre TEXT");
}

// started_at et finished_at (étape 14) : les dates de début et de fin de lecture, au format "2026-12-03".
// null = date inconnue (par exemple un livre lu avant l'appli). Les livres déjà présents reçoivent null.
// Remplies par le serveur quand le statut change, ou à la main sur la fiche (routes/books.ts)
if (!colonnes.some((colonne) => colonne.name === "started_at")) {
  db.exec("ALTER TABLE books ADD COLUMN started_at TEXT");
}
if (!colonnes.some((colonne) => colonne.name === "finished_at")) {
  db.exec("ALTER TABLE books ADD COLUMN finished_at TEXT");
}

export default db;
