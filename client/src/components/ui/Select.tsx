import { useId, type ComponentProps } from "react";
import { ChevronDown } from "lucide-react";

// props du select + libelle
interface SelectProps extends ComponentProps<"select"> {
  label: string;
}

export default function Select({
  label,
  className = "",
  ...props
}: SelectProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {/* relative : la flèche se place par rapport à cette div.
          className (la largeur choisie par la page : w-32, sm:w-60…) va ici, et le menu prend
          toute la largeur de cette div (w-full) : sinon w-full et w-32 se contrediraient */}
      <div className={`relative ${className}`}>
        {/* appearance-none : retire la flèche du navigateur (différente selon Chrome, Firefox, Safari).
            pr-10 : laisse la place à notre flèche, pour qu'un long choix ne passe pas dessous */}
        <select
          id={id}
          className={`h-[46px] w-full appearance-none pl-3 pr-10 rounded-control bg-white border border-field cursor-pointer focus-visible:outline-2 focus-visible:outline-primary`}
          {...props}
        />
        {/* Notre flèche, aux couleurs de l'appli. pointer-events-none : un clic dessus
            passe « à travers » et ouvre bien le menu */}
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/70 pointer-events-none"
        />
      </div>
    </div>
  );
}
