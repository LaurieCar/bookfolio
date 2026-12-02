import { useId, type ComponentProps, type ReactNode } from "react";

// toutes les props d'un input (value, onChange, placeholder, type) + le libellé
interface InputProps extends ComponentProps<"input"> {
  label: string; // label obligatoire
  icon?: ReactNode; // icône facultative, affichée à gauche dans le champ
}

export default function Input({
  label,
  icon,
  className = "",
  ...props
}: InputProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {/* relative : l'icône se place par rapport à cette div */}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/70 pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={id}
          className={`h-[46px] w-full px-3 rounded-control bg-white border border-field placeholder:text-ink/70 focus-visible:outline-2 focus-visible:outline-primary ${icon ? "pl-10" : ""} ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}
