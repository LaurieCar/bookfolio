import { useId, type ComponentProps } from "react";

// toutes les props d'un textarea (value, onChange, placeholder, rows) + un libellé
interface TextareaProps extends ComponentProps<"textarea"> {
  // Facultatif, contrairement à Input : sur la fiche, c'est le titre « Mon avis »
  // qui sert de libellé (relié avec aria-labelledby), pour ne pas l'écrire deux fois
  label?: string;
}

export default function Textarea({
  label,
  className = "",
  ...props
}: TextareaProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      )}
      {/* Même style qu'Input, mais une hauteur minimale au lieu de h-[46px] */}
      <textarea
        id={id}
        className={`min-h-[150px] w-full p-3 rounded-control bg-white border border-field placeholder:text-ink/70 focus-visible:outline-2 focus-visible:outline-primary ${className}`}
        {...props}
      />
    </div>
  );
}
