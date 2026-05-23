import {
  TableMetricValue,
  type TableMetricTone,
} from "@/components/ui/table-metric-value";

export type BetMetricTone = TableMetricTone;

type BetMetricValueProps = {
  value: string;
  tone?: BetMetricTone;
  className?: string;
  compact?: boolean;
};

export function BetMetricValue({
  value,
  tone = "neutral",
  className,
  compact: _compact = true,
}: BetMetricValueProps) {
  return <TableMetricValue value={value} tone={tone} className={className} />;
}
