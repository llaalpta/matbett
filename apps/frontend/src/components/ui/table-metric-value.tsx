import { cn } from "@/lib/utils";

export type TableMetricTone = "positive" | "negative" | "neutral";

type TableMetricValueProps = {
  value: string | number;
  tone?: TableMetricTone;
  layout?: "cell" | "inline";
  className?: string;
};

const toneClassName: Record<TableMetricTone, string> = {
  positive: "text-emerald-600 dark:text-emerald-400",
  negative: "text-red-600 dark:text-red-400",
  neutral: "text-foreground",
};

export function TableMetricValue({
  value,
  tone = "neutral",
  layout = "cell",
  className,
}: TableMetricValueProps) {
  return (
    <div
      className={cn(
        "min-w-0 text-right font-medium whitespace-nowrap tabular-nums",
        layout === "cell" ? "w-full" : "w-auto shrink-0",
        toneClassName[tone],
        className
      )}
    >
      {value}
    </div>
  );
}
