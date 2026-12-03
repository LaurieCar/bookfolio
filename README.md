# 📚 BookFolio

> *Vos lectures prennent vie.*

Une petite application web perso pour **cataloguer mes livres** et suivre mes lectures :

- 📘 **À lire** : les livres qui m'attendent
- 📖 **En cours** : ce que je lis en ce moment
- ✅ **Lus** : les livres terminés, avec ma note (1 à 5 étoiles) et mon avis

Ce qu'on peut faire :

- **Accueil** : mes lectures en cours, mes compteurs et mes dernières lectures
- **Ma bibliothèque** : tous mes livres, filtrés par statut ou par recherche
- **Ajouter un livre** : chercher un livre par titre ou par auteur, puis l'ajouter en un clic
- **Fiche livre** : couverture, résumé et infos ; changer le statut, noter, écrire un avis, supprimer
- **Statistiques** : livres par statut, pages lues, note moyenne et auteurs préférés

Les infos des livres (couverture, auteur, résumé, nombre de pages…) sont récupérées automatiquement grâce à l'**API Google Books**, qui est gratuite.

---

## 🧰 Stack technique

| Partie | Outils |
|---|---|
| **Backend** | Node.js 24, Express 5.2, SQLite (`better-sqlite3` 13), TypeScript 7 |
| **Frontend** | React 19.2, Vite 8.3, React Router 8.4, Tailwind CSS 4.3, Lucide (icônes), TypeScript 6 |
| **API externe** | Google Books |

Node exécute directement les fichiers `.ts` du serveur, en retirant les types : il n'y a pas d'étape de compilation. TypeScript sert uniquement à vérifier le code.

---

## ✅ Prérequis

- [Node.js](https://nodejs.org) **v22.18 ou plus** (développé avec la v24), pour exécuter directement les fichiers TypeScript
- npm **v10 ou plus** (installé avec Node.js)
- [Git](https://git-scm.com)
- Une clé API Google Books (gratuite, voir plus bas)

---

## ⚙️ Installation

### Récupérer le projet

```bash
git clone https://github.com/LaurieCar/bookfolio.git
cd bookfolio
```

### Installer les dépendances

Le serveur et le client ont chacun leurs dépendances :

```bash
cd server
npm install
cd ../client
npm install
```

### Clé API Google Books

1. Sur la [Google Cloud Console](https://console.cloud.google.com), créer un projet.
2. Activer **Books API** (*API et services → Bibliothèque*).
3. Créer une clé API (*API et services → Identifiants → Créer des identifiants → Clé API*).

Copier `server/.env.example` en `server/.env`, puis y mettre la clé :

```env
GOOGLE_BOOKS_API_KEY=ta_cle_ici
```

Le fichier `.env` n'est pas versionné (il est dans le `.gitignore`) : la clé reste sur ton ordinateur.

### Base de données

Rien à installer : la base SQLite tient dans un seul fichier, `server/data/bibliotheque.db`, créé automatiquement au premier lancement du serveur (avec la table `books`). Il n'est pas versionné.

> ⚠️ Lancer le serveur depuis le dossier `server/`, car le chemin de la base est relatif au dossier courant.

### Vérification avant chaque commit

Le script `.githooks/pre-commit` lance `npm run typecheck` (et `npm run lint` pour le client) avant chaque commit, et l'annule en cas d'erreur. Pour l'activer, une fois après le clone, à la racine du projet :

```bash
git config core.hooksPath .githooks
```

---

## 🚀 Lancer l'application

Dans deux terminaux séparés :

```bash
# Terminal 1 : le serveur
cd server
npm run dev
```

```bash
# Terminal 2 : le client
cd client
npm run dev
```

- Application : <http://localhost:5173>
- API : <http://localhost:3001> (test : <http://localhost:3001/api/health>)

Le client envoie ses appels `/api` au serveur grâce au proxy de Vite (`client/vite.config.ts`).

Des requêtes de test de l'API sont prêtes dans `server/requests.http` (extension *REST Client* de VS Code).

### Vérifier le code

| Dossier | Commande | Ce qu'elle fait |
|---|---|---|
| `server/` et `client/` | `npm run typecheck` | vérifie les types TypeScript |
| `client/` | `npm run lint` | vérifie le code avec ESLint |
