"use client";

import { LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type FormSectionCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  accessState?: FormAccessState;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

type FormAccessState = {
  label?: string;
  reason: string;
  summaryOnly?: boolean;
};

type FormAccessNoticeItem = {
  label: string;
  reason: string;
};

type FormAccessNoticeProps = {
  items: Array<FormAccessNoticeItem | null | undefined | false>;
  className?: string;
};

const isFormAccessNoticeItem = (
  item: FormAccessNoticeItem | null | undefined | false
): item is FormAccessNoticeItem => Boolean(item);

const missingAccessReasonFallback =
  "No se puede modificar con el estado actual.";

function resolveAccessReason(reason: string | undefined) {
  if (reason?.trim()) {
    return reason;
  }

  if (process.env.NODE_ENV !== "production") {
    throw new Error(
      "Form access states must provide a visible reason for read-only UI."
    );
  }

  return missingAccessReasonFallback;
}

function SectionHeaderActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-start gap-2 sm:shrink-0 sm:justify-end">
      {children}
    </div>
  );
}

function SectionAccessBadge({ accessState }: { accessState: FormAccessState }) {
  const reason = resolveAccessReason(accessState.reason);
  const label = accessState.label ?? "Bloqueada";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md"
        >
          <LockKeyhole className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-2 p-3 text-xs">
        <div className="font-semibold">{label}</div>
        <p className="text-muted-foreground">
          {accessState.summaryOnly
            ? "Esta sección está bloqueada. Consulta el resumen operativo superior para ver el motivo y las áreas afectadas."
            : reason}
        </p>
      </PopoverContent>
    </Popover>
  );
}

export function FormAccessNotice({ items, className }: FormAccessNoticeProps) {
  const visibleItems = items.filter(isFormAccessNoticeItem);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "border-warning bg-warning/10 text-warning-foreground flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 text-xs",
        className
      )}
    >
      {visibleItems.map((item) => {
        const reason = resolveAccessReason(item.reason);

        return (
          <div
            key={`${item.label}-${reason}`}
            className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5"
          >
            <span className="font-medium">{item.label}</span>
            <span>{reason}</span>
          </div>
        );
      })}
    </div>
  );
}

export function FormSectionCard({
  title,
  description,
  action,
  accessState,
  children,
  className,
  contentClassName,
}: FormSectionCardProps) {
  const headerAction =
    accessState || action ? (
      <SectionHeaderActions>
        {accessState ? <SectionAccessBadge accessState={accessState} /> : null}
        {action}
      </SectionHeaderActions>
    ) : null;

  return (
    <section
      className={cn("bg-card overflow-hidden rounded-lg border", className)}
    >
      <div className="bg-muted/20 flex flex-col gap-2 border-b px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          {description ? (
            <p className="text-muted-foreground mt-0.5 text-xs">
              {description}
            </p>
          ) : null}
        </div>
        {headerAction}
      </div>
      <div className={cn("space-y-3 px-3 py-3", contentClassName)}>
        {children}
      </div>
    </section>
  );
}
