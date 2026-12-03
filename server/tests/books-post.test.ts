// Tests de POST /api/books : l'ajout d'un livre et ses refus (400, 409).
// La base est la base EN MÉMOIRE (DB_PATH=":memory:" dans vitest.config.ts), jamais ma vraie base
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest"; // envoie des requêtes HTTP à app, sans démarrer le serveur
import app from "../app.ts";
import db from "../db.ts";

beforeEach(() => {
  // Lancé avant CHAQUE test : on vide la table pour que chaque test parte d'une base vide.
  // Sans ça, le « 1984 » du test du doublon resterait pour les tests suivants
  // et les tests dépendraient de leur ordre
  db.exec("DELETE FROM books");
});

describe("POST /api/books", () => {
  it("ajoute un livre et renvoie 201", async () => {
    // 1. agir : envoyer un livre
    const response = await request(app)
      .post("/api/books")
      .send({ title: "Dune" });

    // 2. Vérifier
    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Dune");
  });

  it("refuse un livre sans titre (400)", async () => {
    const response = await request(app)
      .post("/api/books")
      .send({ authors: "Frank Herbert" }); // pas de title

    expect(response.status).toBe(400);
    // On vérifie aussi le message : un 400 pour une autre raison ne doit pas faire passer le test
    expect(response.body.error).toBe("Le titre est obligatoire");
  });

  it("refuse un statut invalide (400)", async () => {
    const response = await request(app)
      .post("/api/books")
      .send({ title: "Tchoupi à la plage", status: "fini" }); // mauvais statut

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Statut invalide");
  });

  it("refuse une catégorie invalide (400)", async () => {
    const response = await request(app)
      .post("/api/books")
      .send({ title: "Les miserables", genre: "comique" }); // mauvaise catégorie

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Catégorie invalide");
  });

  it("refuse un livre déjà présent, même google_id (409)", async () => {
    // Le même livre pour les 2 envois : c'est le google_id identique (UNIQUE en base) qui donne le 409
    const livre = { title: "1984", google_id: "abc123" };
    // 1ere requete
    const premiere = await request(app).post("/api/books").send(livre);
    // 2ème requete avec les memes données
    const deuxieme = await request(app).post("/api/books").send(livre);

    expect(premiere.status).toBe(201); // La 1ere requete passe
    expect(deuxieme.status).toBe(409); // La 2eme requete echoue
    expect(deuxieme.body.error).toBe("Ce livre est déjà dans ta bibliothèque");
  });
});
