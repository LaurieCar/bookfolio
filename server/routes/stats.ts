import { Router } from "express";
import db from "../db.ts";
import type { Stats, Statut } from "../types.ts";

const router = Router();

// GET /api/stats : regroupe toutes les stats en un seul objet
router.get("/", (req, res) => {
  // STATS nombre de livres par statut
  const lignes = db
    .prepare("SELECT status, COUNT(*) AS total FROM books GROUP BY status")
    .all() as { status: Statut; total: number }[];
  // remplir l'objet
  const parStatut = { a_lire: 0, en_cours: 0, lu: 0 };
  for (const ligne of lignes) {
    parStatut[ligne.status] = ligne.total;
  }
  const total = parStatut.a_lire + parStatut.en_cours + parStatut.lu;

  // STATS nombre de pages lues
  const { pages } = db
    .prepare("SELECT SUM(page_count) AS pages FROM books WHERE status = 'lu'")
    .get() as { pages: number | null };
  const pagesLues = pages ?? 0; // si aucun livre lu, renvoie 0 au lieu de null

  // STATS note moyenne, sur les livres lus seulement : la fiche n'affiche la note
  // que pour un livre lu, mais la garde en base s'il repasse en « À lire »
  // (null s'il n'y a encore aucune note)
  const { noteMoyenne } = db
    .prepare(
      "SELECT ROUND(AVG(rating), 1) AS noteMoyenne FROM books WHERE rating IS NOT NULL AND status = 'lu'",
    )
    .get() as { noteMoyenne: number | null };

  // STATS top auteurs
  // authors <> '' : sans auteur connu, Google renvoie un texte vide (et pas null) : on l'écarte aussi
  const topAuteurs = db
    .prepare(
      `
        SELECT authors, COUNT(*) AS total
        FROM books
        WHERE status = 'lu' AND authors IS NOT NULL AND authors <> ''
        GROUP BY authors
        ORDER BY total DESC
        LIMIT 5
        `,
    )
    .all() as { authors: string; total: number }[];

  const stats: Stats = { parStatut, total, pagesLues, noteMoyenne, topAuteurs };
  res.json(stats);
});

export default router;
