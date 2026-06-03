"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FilterBarProps = {
  children: ReactNode;
  className?: string;
};

export function FilterBar({ children, className }: FilterBarProps) {
  return (
    <div
      className={cn(
        "bg-card flex flex-col gap-3 rounded-lg border px-4 py-3 lg:flex-row lg:items-end lg:justify-between",
        className
      )}
    >
      {children}
    </div>
  );
}

type FilterBarControlsProps = {
  children: ReactNode;
  className?: string;
};

export function FilterBarControls({
  children,
  className,
}: FilterBarControlsProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end",
        className
      )}
    >
      {children}
    </div>
  );
}

type FilterBarFieldWidth = "select" | "wideSelect" | "date" | "search";

const filterBarFieldWidthClassName: Record<FilterBarFieldWidth, string> = {
  select: "w-full sm:w-[180px]",
  wideSelect: "w-full sm:w-[260px]",
  date: "w-full sm:w-[150px]",
  search: "w-full sm:w-[280px] lg:w-[320px]",
};

type FilterBarFieldProps = {
  label: string;
  children: ReactNode;
  htmlFor?: string;
  width?: FilterBarFieldWidth;
  className?: string;
};

export function FilterBarField({
  label,
  children,
  htmlFor,
  width = "select",
  className,
}: FilterBarFieldProps) {
  const labelClassName =
    "text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase";
  const labelNode = htmlFor ? (
    <label htmlFor={htmlFor} className={labelClassName}>
      {label}
    </label>
  ) : (
    <div className={labelClassName}>{label}</div>
  );

  return (
    <div
      className={cn(
        "min-w-0 space-y-1",
        filterBarFieldWidthClassName[width],
        className
      )}
    >
      {labelNode}
      {children}
    </div>
  );
}
