---
name: audit-dependances
description: Auditer les dépendances npm de BookFolio (server/ et client/) : failles de sécurité, mises à jour disponibles et dépendances installées qui ne servent à rien, puis rendre un rapport classé avec les commandes proposées, sans rien installer ni désinstaller. À utiliser quand je veux vérifier mes dépendances, ou que je tape /audit-dependances.
---

# Auditer les dépendances

But : savoir où en sont mes dépendances (sécurité, versions, utilité) et décider moi-même de ce qu'on change.

**Règle d'or : ne rien modifier.** Pas de `npm install`, `npm update`, `npm uninstall` ni `npm audit fix` pendant l'audit. Le skill propose les commandes, je choisis lesquelles lancer.

## 1. Collecter

Dans `server/`, puis dans `client/` :

- `npm audit` : les failles connues (et `npm audit --json` pour savoir si chaque paquet est une dépendance **directe** ou **indirecte**, champ `isDirect`) ;
- `npm outdated` : les mises à jour disponibles. Il renvoie le code de sortie 1 dès qu'une mise à jour existe : ce n'est pas une erreur ;
- `node --version` et `npm --version`, à comparer aux prérequis du `README.md`.

## 2. Repérer les dépendances inutiles

Pour chaque paquet de `dependencies` et `devDependencies` des deux `package.json`, chercher où il est utilisé. Un paquet n'est pas forcément importé dans le code TypeScript : regarder aussi les fichiers de configuration.

| Où chercher | Exemples |
|---|---|
| `import … from "paquet"` dans `server/**/*.ts` (hors `node_modules`) et `client/src/**` | `express`, `react-router`, `lucide-react` |
| `client/vite.config.ts` | `@vitejs/plugin-react`, `@tailwindcss/vite` |
| `client/eslint.config.js` | `eslint-plugin-*`, `typescript-eslint`, `globals`, `@eslint/js` |
| `client/src/index.css` (`@import`) | `tailwindcss` |
| `"types"` des `tsconfig.json` | `@types/node` |
| scripts du `package.json` (`tsc`, `vite`, `eslint`) | `typescript`, `vite`, `eslint` |
| un paquet `@types/x` | utile seulement si `x` est utilisé |

Classer chaque paquet suspect dans un de ces 3 cas :

1. **Jamais utilisé** : trouvé nulle part → proposer de le désinstaller.
2. **Importé mais inutile** : présent dans le code, mais il ne sert plus à rien. Exemple à vérifier : `cors` dans `server/index.ts`, alors que le proxy Vite `/api` met le client et le serveur sur la même origine (le navigateur ne fait donc pas de requête « cross-origin »). → expliquer pourquoi il semble inutile, et proposer de retirer **l'import et le paquet** ensemble, puis de tester.
3. **Mal rangé** : un outil de développement dans `dependencies` (au lieu de `devDependencies`), ou l'inverse. → proposer de le déplacer.

En cas de doute (paquet utilisé d'une façon qu'on ne voit pas), le dire et ne pas le classer « inutile ».

## 3. Classer

| Priorité | Cas |
|---|---|
| 🔴 À corriger | Faille *high* ou *critical* dans le **serveur** ou dans une dépendance du client qui part avec l'appli (React, React Router…) |
| 🟠 À regarder | Faille dans un outil de développement seulement (Vite, ESLint…) ; faille *moderate* ou *low* |
| 🧹 À nettoyer | Dépendance inutile ou mal rangée (étape 2) |
| 🟢 Sans risque | Mise à jour *patch* ou *mineure* (`5.2.1` → `5.3.0`) |
| ⚪ À planifier | Version **majeure** (`6.x` → `7.x`) : peut casser du code, chacune dans sa propre séance |

Pour chaque faille : dépendance directe ou indirecte (amenée par quel paquet ?), et quelle mise à jour la corrige. Vérifier que la version proposée la corrige vraiment (sortie de `npm audit`), plutôt que de le supposer.

## 4. Rendre le rapport

Un tableau par priorité, de la plus urgente à la moins urgente :

| Dossier | Paquet | Actuelle → proposée | Pourquoi | Risque | Commande |
|---|---|---|---|---|---|

- Pour chaque faille 🔴, une phrase simple : ce qu'elle permettrait concrètement dans BookFolio (ou pourquoi elle ne la touche pas en pratique).
- Pour chaque dépendance 🧹, où on a cherché et pourquoi on la croit inutile.
- Terminer par ce qui est à jour et sain, en une ligne.

## 5. Proposer la suite, sans l'exécuter

- Regrouper les commandes : d'abord les 🔴, puis les 🟢 d'un même dossier ensemble, puis les 🧹. Une majeure ⚪ jamais avec le reste.
- **Jamais** `npm audit fix --force` : il peut faire des montées de version majeures sans prévenir.
- Après chaque groupe que je lance : `npm run typecheck` (et `npm run lint` dans `client/`), puis un essai rapide de l'appli (recherche, ajout, fiche, stats).
- Commit proposé, en français : `fix(server): faille dans <paquet>`, `chore(client): mise à jour des dépendances`, ou `chore(server): retrait de <paquet>`. Ne pas commiter sans que je le demande.
- Proposer de noter dans `docs/00-journal.md` la date de l'audit et ce qui a été décidé (tableau des décisions, ou « Questions en attente » pour ce qui est remis à plus tard).
