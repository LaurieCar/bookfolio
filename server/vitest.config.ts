import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Variables d'environnement pendant les tests : db.ts ouvrira une base en mémoire,
    // jamais ma vraie base. Vitest les met en place AVANT de charger le code
    env: { DB_PATH: ":memory:" },
  },
});
