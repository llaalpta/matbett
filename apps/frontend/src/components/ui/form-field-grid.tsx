"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FormFieldGridProps = {
  children: ReactNode;
  density?: "default" | "compact";
  align?: "start" | "end";
  className?: string;
};

export function FormFieldGrid({
  children,
  density = "default",
  align = "start",
  className,
}: FormFieldGridProps) {
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-1 md:grid-cols-2 xl:grid-cols-4",
        align === "end" && "items-end",
        density === "compact" ? "gap-2" : "gap-4",
        className
      )}
    >
      {children}
    </div>
  );
}
