// 1ᵉʳ test : vérifie que l'outillage marche (Vitest + supertest + app.ts)
import { it, expect } from "vitest";
import request from "supertest"; // envoie des requêtes HTTP à app, sans démarrer le serveur
import app from "../app.ts";

// it("…") : un test, avec une phrase qui dit ce qu'il vérifie (affichée dans le résultat).
// async : la requête prend un peu de temps, on attend sa réponse avec await
it("GET /api/health répond 200 et { message: 'OK' }", async () => {
  // 1. agir : envoyer la requête
  const reponse = await request(app).get("/api/health");

  // 2. vérifier : si une de ces lignes est fausse, le test échoue (✗) et dit pourquoi
  expect(reponse.status).toBe(200); // toBe : pour un nombre ou un texte
  expect(reponse.body).toEqual({ message: "OK" }); // toEqual : compare le contenu d'un objet
});
