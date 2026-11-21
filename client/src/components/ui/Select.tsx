import { useId, type ComponentProps } from "react";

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
      <select
        id={id}
        className={`h-[46px] px-3 rounded-control bg-white border border-line focus-visible:outline-2 focus-visible:outline-primary ${className}`}
        {...props}
      />
    </div>
  );
}
