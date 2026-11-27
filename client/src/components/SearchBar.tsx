import type { Ref } from "react";
import Input from "./ui/Input";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  ref?: Ref<HTMLInputElement>; // facultatif : permet au parent de donner le focus au champ
}

export default function SearchBar({ value, onChange, ref }: SearchBarProps) {
  return (
    <Input
      ref={ref}
      label="Rechercher dans ma bibliothèque"
      placeholder="Titre ou auteur"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
