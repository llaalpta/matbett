"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState } from "./empty-state";

type OperationalEmptyStateProps = {
  isFiltered: boolean;
  emptyTitle: string;
  emptyDescription: string;
  filteredTitle?: string;
  filteredDescription?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  className?: string;
};

export function OperationalEmptyState({
  isFiltered,
  emptyTitle,
  emptyDescription,
  filteredTitle = "Sin resultados",
  filteredDescription = "Ajusta o limpia los filtros para ampliar la búsqueda.",
  action,
  icon,
  className,
}: OperationalEmptyStateProps) {
  return (
    <EmptyState
      title={isFiltered ? filteredTitle : emptyTitle}
      description={isFiltered ? filteredDescription : emptyDescription}
      action={isFiltered ? undefined : action}
      icon={isFiltered ? undefined : icon}
      className={className}
    />
  );
}
