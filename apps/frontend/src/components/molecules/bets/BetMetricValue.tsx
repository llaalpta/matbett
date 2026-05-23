"use client";

import { compactTableCellClassName } from "@/components/ui/table-cell-layout";
import { cn } from "@/lib/utils";

export type BetMetricTone = "positive" | "negative" | "neutral";

type BetMetricValueProps = {
  value: string;
  tone?: BetMetricTone;
  className?: string;
  compact?: boolean;
};

const toneClassName: Record<BetMetricTone, string> = {
  positive: "text-emerald-600 dark:text-emerald-400",
  negative: "text-red-600 dark:text-red-400",
  neutral: "text-foreground",
};

export function BetMetricValue({
  value,
  tone = "neutral",
  className,
  compact = true,
}: BetMetricValueProps) {
  return (
    <div
      className={cn(
        compact
          ? compactTableCellClassName("money")
          : "text-right font-medium whitespace-nowrap tabular-nums",
        toneClassName[tone],
        className
      )}
    >
      {value}
    </div>
  );
}
