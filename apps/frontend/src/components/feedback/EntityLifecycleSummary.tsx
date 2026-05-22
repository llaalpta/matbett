"use client";

import type { LifecycleReason } from "@matbett/shared";
import { AlertTriangle, Info, LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type LifecycleFeedbackTone = "warning" | "locked" | "info";

export type LifecycleFeedbackItem = {
  code: string;
  label: string;
  message: string;
  tone: LifecycleFeedbackTone;
  affectedAreas?: string[];
};

type EntityLifecycleSummaryProps = {
  warnings?: LifecycleReason[];
  locks?: Array<{
    code: string;
    label: string;
    message?: string;
    affectedAreas?: string[];
  }>;
  className?: string;
};

const lifecycleWarningLabels: Record<string, string> = {
  outside_promotion_timeframe: "Fuera de plazo",
  promotion_active_before_start: "Aún no iniciada",
  outside_phase_timeframe: "Fuera de plazo",
  phase_active_before_start: "Aún no iniciada",
  outside_usage_timeframe: "Uso fuera de plazo",
  usage_before_start: "Uso no iniciado",
  child_qc_failed: "Condiciones fallidas",
  child_qc_expired: "Condiciones expiradas",
  no_retries_remaining: "Sin reintentos",
  outside_qualification_timeframe: "Calificación fuera de plazo",
  qualification_before_start: "Calificación no iniciada",
};

const toneStyles: Record<LifecycleFeedbackTone, string> = {
  warning: "border-warning bg-warning/15 text-warning-foreground",
  locked: "border-slate-300 bg-slate-100 text-slate-700",
  info: "border-blue-200 bg-blue-50 text-blue-800",
};

const toneIcons: Record<LifecycleFeedbackTone, ReactNode> = {
  warning: <AlertTriangle className="h-3 w-3" />,
  locked: <LockKeyhole className="h-3 w-3" />,
  info: <Info className="h-3 w-3" />,
};

function dedupeItems(items: LifecycleFeedbackItem[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = `${item.tone}:${item.code}:${item.message}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function getWarningLabel(reason: LifecycleReason) {
  return lifecycleWarningLabels[reason.code] ?? "Aviso";
}

function buildItems({
  warnings,
  locks,
}: Pick<EntityLifecycleSummaryProps, "warnings" | "locks">) {
  return dedupeItems([
    ...(warnings ?? []).map(
      (warning): LifecycleFeedbackItem => ({
        code: warning.code,
        label: getWarningLabel(warning),
        message: warning.message,
        tone: "warning",
      }),
    ),
    ...(locks ?? [])
      .filter((lock) => lock.message?.trim())
      .map(
        (lock): LifecycleFeedbackItem => ({
          code: lock.code,
          label: lock.label,
          message: lock.message?.trim() ?? "",
          tone: "locked",
          affectedAreas: lock.affectedAreas,
        }),
      ),
  ]);
}

function LifecycleFeedbackChip({ item }: { item: LifecycleFeedbackItem }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="max-w-full rounded-md text-left">
          <Badge
            variant="outline"
            className={cn("max-w-full gap-1 truncate", toneStyles[item.tone])}
          >
            {toneIcons[item.tone]}
            <span className="truncate">{item.label}</span>
          </Badge>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 space-y-2 p-3 text-xs">
        <div className="font-semibold">{item.label}</div>
        <p className="text-muted-foreground">{item.message}</p>
        {item.affectedAreas?.length ? (
          <div className="space-y-1">
            <div className="font-medium">Afecta a</div>
            <ul className="list-inside list-disc text-muted-foreground">
              {item.affectedAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

export function EntityLifecycleSummary({
  warnings,
  locks,
  className,
}: EntityLifecycleSummaryProps) {
  const items = buildItems({ warnings, locks });

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 px-3 py-2",
        className,
      )}
    >
      <span className="text-xs font-medium text-muted-foreground">
        Estado operativo
      </span>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {items.map((item) => (
          <LifecycleFeedbackChip
            key={`${item.tone}-${item.code}-${item.message}`}
            item={item}
          />
        ))}
      </div>
    </div>
  );
}
