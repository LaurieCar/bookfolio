---
name: preparer-page
description: Préparer le codage d'une page du front BookFolio en comparant la maquette, le doc 05 et la todo, puis en rendant une checklist. À utiliser quand je vais commencer une page (Accueil, Ma bibliothèque, Ajouter un livre, Fiche livre, Stats) ou que je tape /preparer-page <page>.
---

# Préparer une page

But : rassembler tout ce qu'il faut pour coder la page, avant de commencer à l'écrire.

## 1. Identifier la page

Si je n'ai pas précisé la page, me demander laquelle. Correspondances :

| Page | Route | Fichier | Maquette (`docs/design_maquette/`) |
|---|---|---|---|
| Accueil | `/` | `client/src/pages/HomePage.tsx` | `1. Accueil — ordinateur@1x.png` |
| Ma bibliothèque | `/bibliotheque` | `client/src/pages/LibraryPage.tsx` | `2. Ma bibliothèque — ordinateur@1x.png` |
| Ajouter un livre | `/ajouter` | `client/src/pages/AddBookPage.tsx` | `3. Ajouter un livre — ordinateur@1x.png` |
| Fiche livre | `/livre/:id` | `client/src/pages/BookDetailPage.tsx` | `4. Fiche livre — ordinateur@1x.png` |
| Stats | `/stats` | `client/src/pages/StatsPage.tsx` | `5. Statistiques — ordinateur@1x.png` |

Les routes font foi dans `client/src/App.tsx` : si ce tableau ne correspond plus, le signaler.

## 2. Lire les sources

- **La maquette** (ouvrir le PNG avec l'outil de lecture d'image) : c'est la référence. Si la page n'a pas de maquette, le dire clairement et partir de la charte (`docs/BookFolio_Charte_Graphique_V1.md`) et du doc 05.
- **Le doc 05** (`docs/05-frontend.md`) : la section de la page et la section « La charte graphique dans le code ».
- **La todo** (`docs/06-todo.md`) : l'étape qui correspond à la page et son « ✅ Ce qui doit marcher ».
- **Le code existant** : le fichier de la page (souvent un squelette vide), `client/src/components/`, `client/src/components/ui/`, `client/src/api.ts`, `client/src/types.ts` et `client/src/constants.ts`.

## 3. Rendre la checklist

Répondre avec ces sections, dans cet ordre :

1. **Écarts entre les sources** : tout ce qui diffère entre la maquette, le doc 05 et la todo (un élément présent dans l'une et pas dans l'autre, un libellé différent…). Pour chaque écart, proposer de suivre la maquette, sauf si c'est impossible, et me laisser trancher.
2. **Structure de la page** : les blocs de haut en bas, comme sur la maquette, avec leurs **libellés exacts** (titres, boutons, placeholders, messages vides).
3. **Composants** :
   - déjà disponibles, à réutiliser (avec leur fichier et les props utiles) ;
   - à créer, avec leur rôle et l'endroit où les ranger (`components/ui/` pour le design system, `components/` pour le métier).
4. **Données et API** : les fonctions de `api.ts` à appeler (ou à ajouter), les types utilisés, les états à gérer (chargement, erreur, liste vide).
5. **Style** : les tokens de la charte à utiliser (couleurs, rayons, ombres, polices) et les icônes Lucide visibles sur la maquette. Pas de couleurs Tailwind par défaut.
6. **Notions React nouvelles** : celles que cette page fait apparaître pour la première fois, expliquées simplement avec un petit exemple autonome (pas de variable sortie de nulle part).
7. **Ordre conseillé** : les étapes pour coder la page petit à petit, en vérifiant dans le navigateur après chacune.

Terminer en rappelant le « ✅ Ce qui doit marcher » de la todo, proposer de coder la page en suivant cette checklist, puis `/comparer-maquette` une fois la page codée.
