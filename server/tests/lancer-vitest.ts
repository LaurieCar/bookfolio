// Lance Vitest (c'est ce que fait « npm test »), en contournant un bug de Vitest sous Windows.
//
// Le bug : lancé depuis « c:\… » (c minuscule, comme dans le terminal de VS Code), Vitest
// charge son propre code deux fois (une fois en « c:\… », une fois en « C:\… ») et affiche
// « Vitest failed to find the current suite ». Le corriger dans vitest.config.ts est trop tard :
// Vitest a déjà chargé son code quand il lit la config.
//
// La solution : changer le dossier courant AVANT de démarrer Vitest.
// process.chdir repasse dans le même dossier, écrit avec la lettre du lecteur en majuscule
import { spawnSync } from "node:child_process";

process.chdir(process.cwd().replace(/^[a-z]:/, (lecteur) => lecteur.toUpperCase()));

// Démarre « vitest run » dans ce dossier corrigé ; stdio: "inherit" affiche ses messages ici.
// process.execPath : le chemin de node lui-même ; on lance le fichier de Vitest avec lui
const resultat = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", ...process.argv.slice(2)],
  { stdio: "inherit" },
);

// On renvoie le même code de sortie que Vitest : 1 si un test échoue (le hook bloque le commit)
process.exit(resultat.status ?? 1);
