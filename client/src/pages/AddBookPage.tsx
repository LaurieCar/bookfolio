import { useEffect, useState, type SubmitEvent } from "react";
import { Search } from "lucide-react";
import { addBook, getBooks, searchGoogleBooks } from "../api";
import type { Book, InfosLivre, Statut } from "../types";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Loader from "../components/Loader";
import SearchResult from "../components/SearchResult";

export default function AddBookPage() {
  const [q, setQ] = useState(""); // le texte tapé
  const [recherche, setRecherche] = useState(""); // le texte réellement cherché
  const [resultats, setResultats] = useState<InfosLivre[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mesLivres, setMesLivres] = useState<Book[]>([]); // pour « Déjà dans ta bibliothèque »
  const [ajoutes, setAjoutes] = useState<string[]>([]); // google_id ajoutés pendant la visite

  // À l'arrivée sur la page : charger mes livres
  useEffect(() => {
    getBooks()
      .then(setMesLivres)
      .catch((err: Error) => setError(err.message));
  }, []);

  // Envoi du formulaire (bouton ou touche Entrée)
  function rechercher(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); // pas de rechargement de la page
    const texte = q.trim();
    if (!texte) return;

    setRecherche(texte);
    setResultats([]);
    setError(null);
    setLoading(true);
    searchGoogleBooks(texte)
      .then(setResultats)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // Ajoute un livre, puis le note comme « ajouté ».
  // On renvoie la promesse : SearchResult affiche l'erreur s'il y en a une (409…)
  function ajouter(livre: InfosLivre, status: Statut) {
    return addBook({ ...livre, status }).then(() => {
      const googleId = livre.google_id;
      if (googleId) setAjoutes((anciens) => [...anciens, googleId]);
    });
  }

  const nb = resultats.length;

  return (
    <div className="max-w-[820px] mx-auto">
      {/* React 19 place ce <title> dans le <head> */}
      <title>Ajouter un livre · BookFolio</title>
      <h1 className="font-heading text-2xl md:text-title font-bold leading-tight mt-4">
        Ajouter un livre
      </h1>
      <p className="mt-1 text-ink/70">
        Cherche un livre par son titre, son auteur ou son ISBN.
      </p>

      {/* Carte de recherche */}
      <Card className="p-5 mt-8">
        <form onSubmit={rechercher} className="flex items-end gap-3">
          {/* flex-1 : le champ prend toute la place restante */}
          <div className="flex-1">
            <Input
              label="Titre, auteur ou ISBN"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              icon={<Search size={18} aria-hidden="true" />}
            />
          </div>
          <Button type="submit" disabled={loading}>
            Rechercher
          </Button>
        </form>
      </Card>

      {/* Sous la carte : chargement, erreur, aucun résultat ou résultats */}
      <div className="mt-8">
        {loading && <Loader />}

        {/* Erreur : même bandeau que Ma bibliothèque, annoncé par le lecteur d'écran */}
        {error && (
          <p
            role="alert"
            className="rounded-control bg-danger-line px-4 py-3 text-sm text-danger"
          >
            Un problème est survenu : {error}
          </p>
        )}

        {!loading && !error && recherche && nb === 0 && (
          <p className="text-ink/70">
            Aucun livre trouvé pour « {recherche} ». Essaie avec un autre titre
            ou un ISBN.
          </p>
        )}

        {nb > 0 && (
          <>
            <p className="mb-3 text-sm font-medium text-ink/70">
              {nb} {nb > 1 ? "résultats" : "résultat"} pour « {recherche} »
            </p>
            <div className="space-y-4">
              {resultats.map((livre, index) => (
                <SearchResult
                  key={livre.google_id ?? index}
                  livre={livre}
                  index={index}
                  idExistant={
                    mesLivres.find(
                      (b) =>
                        livre.google_id !== null &&
                        b.google_id === livre.google_id,
                    )?.id
                  }
                  ajoute={
                    livre.google_id !== null &&
                    ajoutes.includes(livre.google_id)
                  }
                  onAjouter={(status) => ajouter(livre, status)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
