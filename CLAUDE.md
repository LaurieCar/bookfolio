# BookFolio

Appli web pour cataloguer sa bibliothèque personnelle (recherche via Google Books, statuts de lecture, notes et avis, statistiques).
C'est un **projet d'apprentissage** : Claude peut coder, en expliquant ce qu'il écrit.

## Stack

- `client/` : React 19 + Vite + Tailwind CSS v4 + React Router, en TypeScript
- `server/` : Node 24 + Express 5 + SQLite (`better-sqlite3`), TypeScript exécuté directement (`node index.ts`)
- Les types partagés entre le client et le serveur sont dans `client/src/types.ts`
- Le client appelle l'API via le proxy Vite `/api`

## Commandes

| Dossier | Lancer | Vérifier |
|---|---|---|
| `client/` | `npm run dev` | `npm run typecheck`, `npm run lint` |
| `server/` | `npm run dev` (lit `server/.env`) | `npm run typecheck` |

Les requêtes de test de l'API sont dans `server/requests.http`.

## Règles de travail

- Répondre en français, avec des explications simples et des exemples concrets.
- Tout extrait de code donné doit être expliqué et autonome : pas de variable qui sort de nulle part.
- UI : suivre les maquettes `docs/design_maquette/*.png` et la charte `docs/BookFolio_Charte_Graphique_V1.md` (tokens `@theme`, pas les couleurs Tailwind par défaut). Signaler tout écart.
- Commits en français, au format `type(portée): message`, par exemple `feat(client): fiche détail d'un livre` ou `fix(server): ...`. Ne pas commiter sans qu'on me le demande.

## Documentation du projet

`docs/` est privé (dans le `.gitignore`) : plan, todo et journal de bord.
Pour reprendre une séance, lire `docs/00-journal.md` (section « Où j'en suis ») et `docs/06-todo.md`.
Puis, s'il y a des points dans la section « À trier » de `docs/10-revue-de-code.md` (relecture de fin de séance), me les présenter **en premier**, simplement, et me laisser décider pour chacun : corriger, reporter ou écarter. Mettre ensuite le fichier à jour.
