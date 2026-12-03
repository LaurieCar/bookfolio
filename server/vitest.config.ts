import { defineConfig } from "vitest/config";

export default defineConfig({
  // Bug de Vitest sous Windows : lancé depuis « c:\… » (c minuscule, comme dans le terminal
  // de VS Code), il charge le code en double et affiche « failed to find the current suite ».
  // On lui donne le dossier avec la lettre du lecteur en majuscule : « C:\… »
  root: process.cwd().replace(/^[a-z]:/, (lecteur) => lecteur.toUpperCase()),
  test: {
    // Variables d'environnement pendant les tests : db.ts ouvrira une base en mémoire,
    // jamais ma vraie base. Vitest les met en place AVANT de charger le code
    env: { DB_PATH: ":memory:" },
  },
});
