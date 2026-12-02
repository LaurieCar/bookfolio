import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Search } from "lucide-react";
import { addBook, getBooks, searchGoogleBooks } from "../api";
import type { Book, ChampRecherche, Genre, InfosLivre, Statut } from "../types";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Loader from "../components/Loader";
import SearchResult from "../components/SearchResult";
import ChoixChamp from "../components/ChoixChamp";

// Le libellé du champ de saisie, selon le choix
const LIBELLES: Record<ChampRecherche, string> = {
  tout: "Titre, auteur ou ISBN",
  titre: "Titre",
  auteur: "Auteur",
};

// La précision ajoutée après la recherche dans les phrases de résultats
const PRECISIONS: Record<ChampRecherche, string> = {
  tout: "",
  titre: " dans les titres",
  auteur: " dans les auteurs",
};

export default function AddBookPage() {
  const [q, setQ] = useState(""); // le texte tapé
  const [recherche, setRecherche] = useState(""); // le texte réellement cherché
  const [champ, setChamp] = useState<ChampRecherche>("tout"); // le choix affiché
  const [champCherche, setChampCherche] = useState<ChampRecherche>("tout"); // le champ de la dernière recherche
  const [resultats, setResultats] = useState<InfosLivre[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mesLivres, setMesLivres] = useState<Book[]>([]); // pour « Déjà dans ta bibliothèque »
  const [ajoutes, setAjoutes] = useState<string[]>([]); // google_id ajoutés pendant la visite

  // useRef : une boîte qui garde une valeur d'un affichage à l'autre, sans réafficher la page
  const champRef = useRef<HTMLInputElement>(null); // le <input>, pour y mettre le curseur
  const numeroRecherche = useRef(0); // numéro de la dernière recherche lancée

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

    // On note le numéro de cette recherche : si une autre commence entre-temps
    // (ou si on change de champ), sa réponse arrivera « en retard » et sera ignorée
    const numero = ++numeroRecherche.current;
    const garder = () => numero === numeroRecherche.current;

    setRecherche(texte);
    setChampCherche(champ);
    setResultats([]);
    setError(null);
    setLoading(true);
    searchGoogleBooks(texte, champ)
      .then((livres) => garder() && setResultats(livres))
      .catch((err: Error) => garder() && setError(err.message))
      .finally(() => garder() && setLoading(false));
  }

  // Changement de champ : on repart de zéro (champ vide, plus de résultats)
  // et on place le curseur dans le champ, pour taper tout de suite
  function changerChamp(nouveau: ChampRecherche) {
    if (nouveau !== champ) {
      numeroRecherche.current++; // une recherche en cours sera ignorée à son arrivée
      setChamp(nouveau);
      setQ("");
      setRecherche("");
      setResultats([]);
      setError(null);
      setLoading(false);
    }
    // ?. : ne rien faire si le champ n'est pas (encore) affiché
    champRef.current?.focus();
  }

  // Ajoute un livre, puis le note comme « ajouté ».
  // On renvoie la promesse : SearchResult affiche l'erreur s'il y en a une (409…)
  function ajouter(livre: InfosLivre, status: Statut, genre: Genre | null) {
    return addBook({ ...livre, status, genre }).then((nouveau) => {
      // Le serveur renvoie le livre créé, avec son id : on l'ajoute à mesLivres,
      // ainsi le résultat connaît son id et peut afficher « Voir la fiche »
      setMesLivres((anciens) => [...anciens, nouveau]);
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
        <ChoixChamp current={champ} onChange={changerChamp} />
        <form onSubmit={rechercher} className="mt-4 flex items-end gap-3">
          {/* flex-1 : le champ prend toute la place restante */}
          <div className="flex-1">
            <Input
              label={LIBELLES[champ]}
              ref={champRef} // React 19 : ref est une prop, Input la transmet au <input>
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
            Aucun livre trouvé pour « {recherche} »{PRECISIONS[champCherche]}.{" "}
            {champCherche === "tout"
              ? "Essaie avec un autre titre ou un ISBN."
              : "Vérifie l'orthographe ou cherche dans Tout."}
          </p>
        )}

        {nb > 0 && (
          <>
            <p className="mb-3 text-sm font-medium text-ink/70">
              {nb} {nb > 1 ? "résultats" : "résultat"} pour « {recherche} »
              {PRECISIONS[champCherche]}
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
                  onAjouter={(status, genre) => ajouter(livre, status, genre)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
