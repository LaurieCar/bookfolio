---
name: bonnes-pratiques-ui
description: Auditer une page du front BookFolio selon les bonnes pratiques UI/UX (hiérarchie, espacement, texte, couleur, profondeur, images, finitions, inspirées de Refactoring UI) et l'accessibilité de base (WCAG), puis rendre un rapport avec des pistes de correction. À utiliser quand je veux vérifier qu'une page suit les bonnes pratiques et les normes, ou que je tape /bonnes-pratiques-ui <page>.
---

# Auditer une page selon les bonnes pratiques UI/UX

But : repérer ce qui, dans une page, s'éloigne des bonnes pratiques d'interface et d'accessibilité, expliquer pourquoi avec des mots simples, et proposer des corrections.

Ce skill **ne remplace pas** `/comparer-maquette` : lui vérifie que la page colle à la maquette, celui-ci vérifie qu'elle suit les bonnes pratiques.

Les règles à vérifier sont dans [regles.md](regles.md), avec un identifiant (`H2`, `C3`, `A1`…). Le lire en entier avant de commencer.

## 1. Identifier la page

Si je n'ai pas précisé la page, me demander laquelle.

| Page | URL | Fichier principal | Maquette (`docs/design_maquette/`) |
|---|---|---|---|
| Accueil | `http://localhost:5173/` | `client/src/pages/HomePage.tsx` | `1. Accueil — ordinateur@1x.png` |
| Ma bibliothèque | `http://localhost:5173/bibliotheque` | `client/src/pages/LibraryPage.tsx` | `2. Ma bibliothèque — ordinateur@1x.png` |
| Ajouter un livre | `http://localhost:5173/ajouter` | `client/src/pages/AddBookPage.tsx` | `3. Ajouter un livre — ordinateur@1x.png` |
| Fiche livre | `http://localhost:5173/livre/<id>` (prendre l'id d'un livre existant via `/bibliotheque`) | `client/src/pages/BookDetailPage.tsx` | `4. Fiche livre — ordinateur@1x.png` |
| Stats | `http://localhost:5173/stats` | `client/src/pages/StatsPage.tsx` | `5. Statistiques — ordinateur@1x.png` |

Si un fichier n'existe pas sous ce nom, le chercher dans `client/src/pages/`.

## 2. Rassembler les références

- Lire les tokens dans `client/src/index.css` (bloc `@theme`) : couleurs, polices, rayons, ombres. C'est le « système » du projet : les règles `S1` à `S3` vérifient qu'on s'y tient.
- Survoler la charte `docs/BookFolio_Charte_Graphique_V1.md` et ouvrir la maquette PNG de la page. Elles servent à **reconnaître un choix voulu**, pas à juger la page (c'est le rôle de `/comparer-maquette`).

## 3. Observer la page dans le navigateur

- C'est moi qui lance le client (`npm run dev` dans `client/`) et le serveur (`npm run dev` dans `server/`). Si la page ne répond pas ou affiche une erreur de chargement, me demander de les lancer, sans les démarrer à ma place.
- Ouvrir l'URL dans le navigateur intégré, régler la fenêtre à **1280 px** de large et faire des captures de toute la hauteur.
- Refaire une capture à **390 px** de large (téléphone) pour les règles de mise en page.
- Mesurer plutôt que deviner : lire les styles calculés (couleur, taille, graisse, interligne, largeur des paragraphes) et calculer les **contrastes** texte / fond.
- Tester au clavier : `Tab` sur toute la page (focus visible ? ordre logique ?).
- Si possible, voir les états : vide, chargement, erreur, survol.

## 4. Lire le code

Ouvrir le fichier de la page et les composants qu'il utilise (`client/src/components/`, `client/src/components/ui/`). Y repérer :

- les valeurs écrites en dur (`text-[13px]`, `#a12a1f`, `mt-[18px]`) au lieu des tokens ou de l'échelle Tailwind ;
- les balises (`h1`, `button`, `a`, `label`, `alt`) pour les règles d'accessibilité.

## 5. Vérifier les règles

Passer les règles de [regles.md](regles.md) une par une. Pour chaque problème, noter : la règle, l'endroit (bloc de la page et `fichier:ligne`), ce qu'on observe (avec la mesure si possible) et la correction proposée.

**Avant de noter un problème, comparer avec la maquette et la charte :**

- si la maquette ou la charte montre ce choix, ce **n'est pas un problème** : le classer dans « Écarts avec la maquette » (étape 6), sans proposer de le changer ;
- sinon, c'est un problème de la page.

Ne pas signaler une règle qui ne s'applique pas à la page (exemple : pas de tableau de nombres, donc pas de `T6`).

## 6. Rendre le rapport

En français, avec des explications simples (c'est un projet d'apprentissage).

**Problèmes**, du plus grave au plus léger :

| Gravité | Règle | Où | Constat | Piste de correction |
|---|---|---|---|---|

- Gravité : 🔴 **bloquant** (accessibilité : contraste insuffisant, pas de focus, image sans `alt`…), 🟠 **important** (hiérarchie, lisibilité, cohérence), 🟡 **détail** (finition).
- « Constat » : ce qu'on voit, chiffré si possible (`contraste 3,1:1`, `12 px`, `92 caractères par ligne`).
- « Piste de correction » : le fichier, la classe ou le token à utiliser. Tout extrait de code doit être expliqué et autonome.
- Sous le tableau, pour chaque règle citée, une phrase qui explique **pourquoi** cette règle existe.

**Écarts avec la maquette (à toi de décider)** : les cas où la maquette ou la charte va contre une bonne pratique. Pour chacun : ce que montre la maquette, la règle concernée, le risque, une option possible. **Ne rien proposer d'appliquer ici** : c'est moi qui tranche.

**Déjà conforme** : en deux ou trois lignes, ce que la page fait bien.

## 7. Après le rapport

- Remettre la fenêtre du navigateur à sa taille normale.
- Me proposer d'appliquer les corrections de la section « Problèmes », en commençant par les 🔴. Ne rien modifier sans mon accord.
- Après les corrections, refaire une capture et revérifier les règles concernées.
- Si un écart avec la maquette est tranché, proposer de noter la décision dans `docs/00-journal.md` (tableau des décisions).
