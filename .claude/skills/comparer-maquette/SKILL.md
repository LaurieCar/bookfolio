---
name: comparer-maquette
description: Comparer une page du front BookFolio telle qu'elle s'affiche dans le navigateur avec sa maquette PNG, et lister les différences. À utiliser quand j'ai codé une page et que je veux vérifier qu'elle colle à la maquette, ou que je tape /comparer-maquette <page>.
---

# Comparer une page à sa maquette

But : lister les différences entre la page et sa maquette, puis proposer de les corriger.

## 1. Identifier la page

Si je n'ai pas précisé la page, me demander laquelle.

| Page | URL | Maquette (`docs/design_maquette/`) |
|---|---|---|
| Accueil | `http://localhost:5173/` | `1. Accueil — ordinateur@1x.png` |
| Ma bibliothèque | `http://localhost:5173/bibliotheque` | `2. Ma bibliothèque — ordinateur@1x.png` |
| Ajouter un livre | `http://localhost:5173/ajouter` | `3. Ajouter un livre — ordinateur@1x.png` |
| Fiche livre | `http://localhost:5173/livre/<id>` (prendre l'id d'un livre existant via `/bibliotheque`) | `4. Fiche livre — ordinateur@1x.png` |
| Stats | `http://localhost:5173/stats` | **aucune maquette** : comparer à la charte `docs/BookFolio_Charte_Graphique_V1.md` à la place |

## 2. Afficher la page

- C'est moi qui lance le client (`npm run dev` dans `client/`) et le serveur (`npm run dev` dans `server/`). Si la page ne répond pas, ou si elle affiche une erreur de chargement des données, me demander de les lancer, sans les démarrer à ma place.
- Ouvrir l'URL dans le navigateur intégré.
- Régler la fenêtre à **1280 px de large** (largeur des maquettes « ordinateur ») avant les captures.
- Faire des captures de toute la hauteur de la page, en faisant défiler si besoin.

## 3. Comparer

Ouvrir la maquette PNG, puis la comparer bloc par bloc, de haut en bas, avec les captures. Vérifier :

- **Contenu** : éléments présents ou manquants, libellés exacts (majuscules, ponctuation, accents), icônes.
- **Mise en page** : ordre des blocs, alignements, nombre de colonnes de la grille, largeur du contenu.
- **Espacements** : marges et écarts nettement différents.
- **Style** : couleurs, polices (Poppins pour les titres, Inter pour le texte), tailles et graisses, rayons, ombres, bordures.
- **États** : si possible, tester aussi l'état vide, le survol des boutons et des cartes, et le lien actif dans la Navbar.

Pour juger une couleur précise, la lire dans le navigateur (style calculé de l'élément) plutôt qu'à l'œil, et retrouver le token de la charte qui lui correspond.

## 4. Rendre le rapport

Un tableau des différences, de la plus visible à la plus subtile :

| Bloc | Maquette | Ma page | Piste de correction |
|---|---|---|---|

- La « piste de correction » indique le fichier concerné et la modification à faire (classe, token, libellé).
- Signaler à part ce qui vient sans doute de **données de test** (titre trop long, couverture manquante) plutôt que du code.
- Terminer par ce qui est déjà conforme, en une ou deux lignes.
- Remettre la fenêtre du navigateur à sa taille normale à la fin.
- Proposer d'appliquer les corrections. Après les avoir appliquées, refaire une capture pour vérifier.
