import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { operationalTextClassNames } from "./typography";

type EmbeddedTableSectionProps = {
  title: string;
  children: ReactNode;
  className?: string;
};

export function EmbeddedTableSection({
  title,
  children,
  className,
}: EmbeddedTableSectionProps) {
  return (
    <div className={cn("w-fit max-w-full space-y-1.5", className)}>
      <div className={operationalTextClassNames.microLabel}>{title}</div>
      {children}
    </div>
  );
}
