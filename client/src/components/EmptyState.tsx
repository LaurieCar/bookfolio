import type { ReactNode } from "react";

interface EmptyStateProps {
  message: string;
  children?: ReactNode; // facultatif : une action pour sortir de l'état vide (un bouton…)
}

export default function EmptyState({ message, children }: EmptyStateProps) {
  return (
    <div className="py-12 flex flex-col items-center gap-4 text-center">
      <p className="text-ink/70">{message}</p>
      {children}
    </div>
  );
}
