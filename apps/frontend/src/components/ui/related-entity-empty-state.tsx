"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { EmptyState } from "./empty-state";

type RelatedEntityEmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: LucideIcon;
  className?: string;
};

export function RelatedEntityEmptyState({
  title,
  description,
  action,
  icon,
  className,
}: RelatedEntityEmptyStateProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={action}
      icon={icon}
      className={cn("min-h-[112px] px-4 py-5", className)}
    />
  );
}
