import { useState, type FocusEvent } from "react";
import Input from "./ui/Input";
import type { Book } from "../types";

// Les 2 colonnes de dates d'un livre
type ChampDate = "started_at" | "finished_at";

interface DatesLectureProps {
  book: Book;
  // fournie par la fiche : envoie la date au serveur et affiche le livre mis à jour
  onEnregistrer: (changements: Partial<Book>) => Promise<void>;
}

// La date du jour en heure locale, au format "2026-12-03" (l'astuce "sv-SE", comme côté serveur)
function aujourdhui(): string {
  return new Date().toLocaleDateString("sv-SE");
}

// « Lu en 9 jours » : l'écart entre les 2 dates.
// Date.parse("2026-11-20") donne un nombre de millisecondes ; un jour = 86 400 000 ms
function dureeLecture(debut: string, fin: string): string {
  const jours = Math.round((Date.parse(fin) - Date.parse(debut)) / 86_400_000);
  if (jours === 0) return "Lu dans la journée";
  return `Lu en ${jours} ${jours > 1 ? "jours" : "jour"}`;
}

export default function DatesLecture({ book, onEnregistrer }: DatesLectureProps) {
  const [erreur, setErreur] = useState<string | null>(null);

  // Enregistre une date quand on quitte le champ (pas à chaque frappe : en tapant l'année,
  // le navigateur passerait par « 0002 », « 0020 »… et chaque étape serait envoyée)
  function enregistrer(champ: ChampDate, e: FocusEvent<HTMLInputElement>) {
    const actuelle = book[champ];
    // Saisie incomplète (ex. le jour effacé pour le retaper) : le navigateur donne "" comme
    // pour un champ vidé exprès. badInput fait la différence : on remet l'ancienne date sans
    // rien envoyer, sinon la date enregistrée serait effacée
    if (e.target.validity.badInput) {
      e.target.value = actuelle ?? "";
      return;
    }
    const saisie = e.target.value || null; // champ vidé ("") = date inconnue (null)
    if (saisie === actuelle) return; // rien n'a changé : pas d'envoi
    setErreur(null);
    const input = e.target; // on garde le champ pour pouvoir le remettre en cas d'erreur
    onEnregistrer({ [champ]: saisie }).catch((err: Error) => {
      setErreur(err.message);
      input.value = actuelle ?? ""; // le serveur a refusé : on réaffiche l'ancienne date
    });
  }

  const max = aujourdhui(); // le calendrier ne propose pas de date dans le futur

  return (
    <div className="space-y-2">
      {/* flex-wrap : sur téléphone, le 2ᵉ champ passe dessous s'il manque de place */}
      <div className="flex flex-wrap gap-3">
        {/* Champs « non contrôlés » : defaultValue donne la valeur de départ, puis le navigateur
            gère la saisie lui-même. key : quand la date change côté serveur (ex. passage en
            « En cours »), la clé change et React recrée le champ avec la nouvelle date */}
        <div className="w-44">
          <Input
            key={book.started_at ?? "vide"}
            type="date"
            label="Commencé le"
            defaultValue={book.started_at ?? ""}
            max={book.finished_at ?? max} // pas après la date de fin
            onBlur={(e) => enregistrer("started_at", e)}
          />
        </div>
        {/* La date de fin n'a de sens que pour un livre lu */}
        {book.status === "lu" && (
          <div className="w-44">
            <Input
              key={book.finished_at ?? "vide"}
              type="date"
              label="Terminé le"
              defaultValue={book.finished_at ?? ""}
              min={book.started_at ?? undefined} // pas avant la date de début
              max={max}
              onBlur={(e) => enregistrer("finished_at", e)}
            />
          </div>
        )}
      </div>

      {/* Bonus : la durée, seulement si les 2 dates sont connues */}
      {book.status === "lu" && book.started_at && book.finished_at && (
        <p className="text-sm text-ink/70">
          {dureeLecture(book.started_at, book.finished_at)}
        </p>
      )}

      {/* role="alert" : le lecteur d'écran lit le message dès qu'il apparaît */}
      {erreur && (
        <p role="alert" className="text-sm text-danger">
          La date n'a pas pu être enregistrée : {erreur}
        </p>
      )}
    </div>
  );
}
