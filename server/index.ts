// Démarre le serveur. L'application (routes, erreurs) est dans app.ts :
// les tests l'importent de là, sans démarrer le serveur ni prendre le port 3001
import app from "./app.ts";

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
