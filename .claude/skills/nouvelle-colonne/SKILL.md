---
name: nouvelle-colonne
description: Ajouter une colonne à la table books de BookFolio (migration SQLite, type Book, validation de l'API, tests, doc) sans oublier aucun endroit du code. À utiliser quand une fonctionnalité demande une nouvelle donnée en base (dates de lecture, page actuelle, favori…), ou que je tape /nouvelle-colonne <nom>.
---

# Ajouter une colonne à la table `books`

But : faire évoluer une base qui contient déjà mes livres, sans rien casser et sans oublier un des endroits qui décrivent un livre.

Modèle à suivre : la colonne `genre` (étape 13.1, commit `feat(server): catégorie personnelle d'un livre`). La relire dans `server/db.ts`, `server/types.ts` et `server/routes/books.ts` avant de commencer.

## 1. Définir la colonne

Si je n'ai pas tout précisé, me poser les questions qui manquent, puis résumer la colonne dans un petit tableau avant de coder :

| Question | Exemple (`genre`) |
|---|---|
| Nom (anglais, `snake_case`, comme les autres colonnes) | `genre` |
| Type SQLite (`TEXT`, `INTEGER`) | `TEXT` |
| Valeurs autorisées | une des 13 clés de `Genre`, ou `NULL` |
| Sens de `NULL` | « Non classé » |
| Qui la remplit : moi (via le `PUT`), le serveur automatiquement, ou Google (au `POST`) ? | moi, via le `PUT` |
| Information du livre (`InfosLivre`) ou donnée perso (`Book`) ? | donnée perso → `Book` |
| Faut-il filtrer, trier ou compter dessus (`GET /api/books`, `/api/stats`) ? | filtrer (étape 13.3) |

Vérifier aussi qu'une colonne est vraiment nécessaire : si la valeur se calcule à partir des colonnes existantes, le dire et proposer de la calculer à la place.

## 2. Les endroits à modifier, dans cet ordre

### 2.1 `server/db.ts` : la migration
- Ajouter un bloc dans la section « Migrations », **après** le `CREATE TABLE`, sur le modèle de `genre` : `if (!colonnes.some((colonne) => colonne.name === "…")) { db.exec("ALTER TABLE books ADD COLUMN … …"); }`, avec un commentaire qui dit à quelle étape et à quoi sert la colonne.
- **Ne pas** modifier le `CREATE TABLE` : sur une base neuve, la migration ajoute la colonne juste après.
- Limites de `ALTER TABLE ADD COLUMN` dans SQLite : pas de `UNIQUE`, et pas de `NOT NULL` sans `DEFAULT`. Garder la colonne facultative (`NULL` permis) et vérifier les valeurs dans le serveur, comme pour `genre`.
- 💾 Si la base contient mes **vrais livres**, me rappeler de copier `server/data/bibliotheque.db` avant le premier démarrage avec la migration. Le nom de la copie doit **finir par `.db`** (par exemple `sauvegarde-2026-12-02.db`) : le `.gitignore` ignore `*.db`, mais pas `.db.bak`, qui partirait sur GitHub.

### 2.2 `server/types.ts` : le type
- Ajouter le champ dans `Book` (donnée perso) ou dans `InfosLivre` (information du livre venue de Google), avec `| null` si la colonne peut être vide, et un commentaire sur le sens de `null`.
- Si les valeurs forment une liste fermée, créer un type union (comme `Statut` ou `Genre`) et l'ajouter à la réexportation de `client/src/types.ts`.

### 2.3 `server/routes/books.ts` : l'API
- **`PUT`** : si je remplis la colonne moi-même, ajouter la validation (400 avec un message en français, comme « Catégorie invalide »), puis `colonne = @colonne` dans le `SET` de l'`UPDATE` **et** dans l'objet passé à `.run(...)`. Les deux sont nécessaires : l'oubli du second donne une erreur SQLite « Missing named parameter ».
- **`POST`** : seulement si la valeur est connue à l'ajout (sinon la colonne reste `NULL`, rien à faire).
- **Remplissage automatique** (par exemple une date quand le statut change) : l'écrire dans le `PUT`, et décider avec moi des cas limites (retour en arrière du statut…).
- Une liste de valeurs autorisées (comme `GENRES`) doit contenir les mêmes clés que le type : TypeScript ne détecte pas un oubli, seulement une faute de frappe.

### 2.4 Les autres routes, si la colonne y sert
- `GET /api/books` (filtre ou tri) et `server/routes/stats.ts` (statistiques) : seulement si c'est prévu par l'étape en cours, sinon le noter pour plus tard.

### 2.5 `server/requests.http` : les tests
Ajouter, après les requêtes `PUT` existantes, au moins : une valeur valide (→ 200), `null` (→ 200) et une valeur invalide (→ 400).

### 2.6 Le client (seulement les types et constantes)
- `client/src/api.ts` : en général rien, `updateBook` accepte déjà `Partial<Book>`.
- `client/src/constants.ts` : si la colonne stocke des clés, ajouter les libellés à afficher (`Record<…, string>`, comme `STATUTS`), ou le noter pour l'étape d'interface.
- L'interface (menus, affichage) n'est **pas** dans ce skill : c'est l'étape suivante, avec `/preparer-page` si besoin.

### 2.7 La doc
- `docs/03-base-de-donnees.md` : ajouter une ligne au tableau des colonnes (nom, type, obligatoire, explication, étape de la migration).
- `docs/06-todo.md` : cocher les cases faites.
- `docs/00-journal.md` : une ligne au tableau des décisions si un choix a été fait (nom, sens de `null`, valeurs autorisées).

## 3. Vérifier

1. `npm run typecheck` dans `server/` **et** dans `client/` (le type `Book` est partagé).
2. Démarrer le serveur : la migration s'applique. Vérifier que la colonne existe (`PRAGMA table_info(books)`).
3. **Redémarrer** le serveur : aucune erreur (la migration ne doit pas se relancer).
4. Lancer les requêtes ajoutées dans `requests.http` et vérifier les codes (200 / 200 / 400).
5. Arrêter tout serveur lancé pour le test.

## 4. Rendre

- Expliquer chaque modification simplement, avec l'extrait de code concerné (pas de variable sortie de nulle part).
- Donner le résultat des vérifications, y compris ce qui n'a pas pu être testé.
- Proposer un message de commit au format `feat(server): …`, sans commiter.
