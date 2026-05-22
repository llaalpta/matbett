import { cn } from "@/lib/utils";

type CompactTableCellKind = "date" | "time" | "money" | "odds" | "percent";

const compactTableCellWidthClassName: Record<CompactTableCellKind, string> = {
  date: "w-[80px] min-w-[80px] max-w-[80px]",
  time: "w-[72px] min-w-[72px] max-w-[72px]",
  money: "w-[80px] min-w-[80px] max-w-[80px]",
  odds: "w-[64px] min-w-[64px] max-w-[64px]",
  percent: "w-[72px] min-w-[72px] max-w-[72px]",
};

export function compactTableCellClassName(
  kind: CompactTableCellKind,
  className?: string
) {
  return cn(
    compactTableCellWidthClassName[kind],
    "tabular-nums whitespace-nowrap",
    kind === "date" || kind === "time" ? "truncate" : "text-right font-medium",
    className
  );
}
