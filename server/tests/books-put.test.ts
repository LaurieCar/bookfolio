// Tests de PUT /api/books/:id : la modification d'un livre (note, catégorie) et ses refus (400, 404)
// La base est la base en MEMOIRE (DB_PATH=":memory:" dans vitest.config.ts), jamais ma vraie base
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest"; // envoie des requetes HTTP à app, sans démarrer le serveur
import app from "../app.ts";
import db from "../db.ts";
import { finished } from "node:stream";

beforeEach(() => {
  // lancé avant chaque test : chaque test part d'une base vide
  db.exec("DELETE FROM books");
});

// Pour modifier un livre, il faut d'abord qu'il existe : chaque test en créé un avec cette fonction.
// Elle renvoie l'id du livre créé. On ne l'écrit jamais en dur (/api/books/1) : SQLite ne réutilise
// pas forcément les numéros des livres supprimés par le beforeEach
async function creerLivre(): Promise<number> {
  const response = await request(app)
    .post("/api/books")
    .send({ title: "Dune" });
  return response.body.id;
}

describe("PUT /api/books/:id", () => {
  it("modifie la note et garde le reste du livre", async () => {
    // 1. Préparer : un livre existant
    const id = await creerLivre();

    // 2. Agir : n'envoyer que la note
    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ rating: 4 });

    // 3. Vérifier
    expect(response.status).toBe(200);
    expect(response.body.rating).toBe(4);
    // Le PUT fusionne l'existant et les changements : le titre, non envoyé, doit être toujours la
    expect(response.body.title).toBe("Dune");
  });

  it("refuse une note hors de 1 à 5 (400)", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ rating: 6 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("La note doit être comprise entre 1 et 5");
  });

  it("modifie la categorie", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ genre: "science_fiction" });

    expect(response.status).toBe(200);
    expect(response.body.genre).toBe("science_fiction");
  });

  it("refuse une categorie invalide (400)", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ genre: "comique" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Catégorie invalide");
  });

  it("renvoie 404 pour un livre inexistant", async () => {
    // pas de livre créé : la table est vide, l'id 99999 n'existe donc pas
    const response = await request(app)
      .put("/api/books/99999")
      .send({ rating: 4 });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Livre introuvable");
  });
});

// La date du jour en heure française, au format "2026-12-26" calculée comme le fait le serveur
// On ne peut pas écrire la date en dur : le test échouerait dès le lendemain
function aujourdhui(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
}

describe("PUT /api/books/:id : dates de lecture", () => {
  it("passe en En cours : début = aujourd'hui, pas de fin", async () => {
    const id = await creerLivre(); // créé en "A lire", sans date

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ status: "en_cours" });

    expect(response.status).toBe(200);
    expect(response.body.started_at).toBe(aujourdhui());
    expect(response.body.finished_at).toBe(null);
  });

  it("passe en Lu : fin = aujourd'hui, le début ne bouge pas", async () => {
    const id = await creerLivre();
    // un livre commencé le 2 nov (date mise manuellement)
    await request(app)
      .put(`/api/books/${id}`)
      .send({ status: "en_cours", started_at: "2026-11-02" });

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ status: "lu" });

    expect(response.body.started_at).toBe("2026-11-02");
    expect(response.body.finished_at).toBe(aujourdhui());
  });

  it("relecture : un livre lu repasse en En cours, début = aujourd'hui, fin effacée", async () => {
    const id = await creerLivre();
    // préparer : un livre déjà lu en janvier
    await request(app).put(`/api/books/${id}`).send({
      status: "lu",
      started_at: "2026-01-10",
      finished_at: "2026-01-20",
    });

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ status: "en_cours" });

    expect(response.body.started_at).toBe(aujourdhui());
    expect(response.body.finished_at).toBe(null);
  });

  it("retour en A lire : les 2 dates sont effacées", async () => {
    const id = await creerLivre();
    await request(app).put(`/api/books/${id}`).send({
      status: "lu",
      started_at: "2026-01-10",
      finished_at: "2026-01-20",
    });

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ status: "a_lire" });

    expect(response.body.started_at).toBe(null);
    expect(response.body.finished_at).toBe(null);
  });

  it("accepte une date saisie à la main", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ started_at: "2026-11-02" });

    expect(response.status).toBe(200);
    expect(response.body.started_at).toBe("2026-11-02");
  });

  it("refuse une date qui n'existe pas, le 30 février (400)", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ started_at: "2026-02-30" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Date invalide");
  });

  it("refuse une date dans le futur (400)", async () => {
    const id = await creerLivre();

    const response = await request(app)
      .put(`/api/books/${id}`)
      .send({ started_at: "2999-12-01" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Date invalide");
  });

  it("refuse une fin avant le début (400)", async () => {
    const id = await creerLivre();

    const response = await request(app).put(`/api/books/${id}`).send({
      status: "lu",
      started_at: "2026-12-10",
      finished_at: "2026-12-01",
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      "La date de fin ne peut pas être avant la date de début",
    );
  });
});
