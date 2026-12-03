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

// Le nombre de résultats que le serveur demande à Google à chaque fois.
// ⚠️ Doit rester égal à PAR_PAGE dans server/routes/search.ts
const PAR_PAGE = 20;

// Y a-t-il sans doute d'autres résultats ? Oui si Google a renvoyé au moins une demi-page.
// (Google retire parfois quelques livres de sa réponse : 18 résultats sur 20 ne veut pas dire « fini »)
function pageBienRemplie(nombre: number): boolean {
  return nombre >= PAR_PAGE / 2;
}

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
  // « Voir plus de résultats » : y a-t-il sans doute une suite, chargement et erreur de la suite
  const [suite, setSuite] = useState(false);
  const [debutSuite, setDebutSuite] = useState(0); // le n° du 1ᵉʳ résultat de la prochaine suite
  const [chargementSuite, setChargementSuite] = useState(false);
  const [erreurSuite, setErreurSuite] = useState<string | null>(null);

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
    setSuite(false);
    setErreurSuite(null);
    setChargementSuite(false);
    setLoading(true);
    searchGoogleBooks(texte, champ)
      .then((livres) => {
        if (!garder()) return;
        setResultats(livres);
        setDebutSuite(PAR_PAGE); // la suite commencera au 21ᵉ résultat
        setSuite(pageBienRemplie(livres.length));
      })
      .catch((err: Error) => garder() && setError(err.message))
      .finally(() => garder() && setLoading(false));
  }

  // « Voir plus de résultats » : demande les 20 suivants à Google et les ajoute en bas de la liste.
  // On relance la même recherche (recherche et champCherche, pas ce qui est tapé dans le champ),
  // en commençant après les résultats déjà demandés
  function voirPlus() {
    if (chargementSuite) return; // une suite est déjà en route : on ignore ce clic
    // Pas de ++ : c'est la même recherche. Si une nouvelle recherche commence entre-temps,
    // le numéro change et cette réponse sera ignorée
    const numero = numeroRecherche.current;
    const garder = () => numero === numeroRecherche.current;

    setChargementSuite(true);
    setErreurSuite(null);
    searchGoogleBooks(recherche, champCherche, debutSuite)
      .then((livres) => {
        if (!garder()) return;
        // Google renvoie parfois un livre déjà affiché : on ne garde que les nouveaux.
        // Un Set des google_id déjà à l'écran permet de vérifier vite « déjà vu ? »
        const dejaVus = new Set(resultats.map((livre) => livre.google_id));
        const nouveaux = livres.filter(
          (livre) => livre.google_id === null || !dejaVus.has(livre.google_id),
        );
        setResultats([...resultats, ...nouveaux]);
        setDebutSuite(debutSuite + PAR_PAGE);
        // Plus de bouton si Google n'a presque rien renvoyé, ou rien de nouveau
        setSuite(pageBienRemplie(livres.length) && nouveaux.length > 0);
      })
      .catch((err: Error) => garder() && setErreurSuite(err.message))
      .finally(() => garder() && setChargementSuite(false));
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
      setSuite(false);
      setErreurSuite(null);
      setChargementSuite(false);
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

            {/* Sous la liste : le bouton pour charger la suite, ou « plus rien » après au moins un clic.
                debutSuite > PAR_PAGE : on a déjà chargé au moins une suite */}
            <div className="mt-6 flex flex-col items-center gap-2">
              {suite && (
                // aria-disabled et pas disabled : un bouton disabled perd le focus clavier,
                // qui retomberait en haut de la page (comme pour « Enregistrer » sur la fiche)
                <Button
                  variant="secondary"
                  onClick={voirPlus}
                  aria-disabled={chargementSuite}
                >
                  {chargementSuite ? "Chargement…" : "Voir plus de résultats"}
                </Button>
              )}
              {/* role="status" : le lecteur d'écran annonce la fin de la liste */}
              <p role="status" className="text-sm text-ink/70">
                {!suite && debutSuite > PAR_PAGE && "Pas d'autres résultats."}
              </p>
              {erreurSuite && (
                <p role="alert" className="text-sm text-danger">
                  La suite n'a pas pu être chargée : {erreurSuite}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
