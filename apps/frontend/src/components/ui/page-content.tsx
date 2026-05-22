import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageContentProps = {
  children: ReactNode;
  className?: string;
  fitViewport?: boolean;
  reserveActionBar?: boolean;
  spacing?: "compact" | "default" | "loose";
  variant?: "full" | "form";
};

const spacingClassName = {
  compact: "space-y-4",
  default: "space-y-5",
  loose: "space-y-6",
};

const viewportSpacingClassName = {
  compact: "xl:gap-4",
  default: "xl:gap-5",
  loose: "xl:gap-6",
};

const variantClassName = {
  full: "",
  form: "max-w-6xl",
};

const actionBarReserveClassName =
  "pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pb-[calc(5.5rem+env(safe-area-inset-bottom))]";

export function PageContent({
  children,
  className,
  fitViewport = false,
  reserveActionBar = false,
  spacing = "default",
  variant = "full",
}: PageContentProps) {
  return (
    <div
      className={cn(
        "w-full min-w-0",
        spacingClassName[spacing],
        fitViewport && "xl:flex xl:h-full xl:min-h-0 xl:flex-col xl:space-y-0",
        fitViewport && viewportSpacingClassName[spacing],
        variantClassName[variant],
        reserveActionBar && actionBarReserveClassName,
        className
      )}
    >
      {children}
    </div>
  );
}
