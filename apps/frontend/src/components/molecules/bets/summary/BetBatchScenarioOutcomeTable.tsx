"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { cn } from "@/lib/utils";
import {
  formatCurrencyAmount,
  formatFixedPercentage,
  formatSignedCurrencyAmount,
  getSignedMetricToneClass,
} from "@/utils/formatters";

import type { ScenarioOutcomeSummary } from "../types";

type BetBatchScenarioOutcomeTableProps = {
  summary: ScenarioOutcomeSummary;
  mainLeg: BetBatchFormValues["legs"][number] | undefined;
  hedge1Leg: BetBatchFormValues["legs"][number] | undefined;
};

const headClassName =
  "text-muted-foreground h-8 px-2 py-1.5 text-left text-[11px] font-semibold";
const numericHeadClassName = cn(headClassName, "text-right");
const cellClassName = "px-2 py-1.5 text-xs";
const numericCellClassName = cn(cellClassName, "text-right tabular-nums");

export function BetBatchScenarioOutcomeTable({
  summary,
}: BetBatchScenarioOutcomeTableProps) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        <SummaryMetric
          label="Stake principal"
          value={formatCurrencyAmount(summary.totals.mainStake)}
        />
        <SummaryMetric
          label="Stake cobertura"
          value={formatCurrencyAmount(summary.totals.hedge1Stake)}
        />
        <SummaryMetric
          label="Turnover"
          value={formatCurrencyAmount(summary.totals.turnover)}
        />
        <SummaryMetric
          label="Riesgo total"
          value={formatSignedCurrencyAmount(summary.totals.risk)}
          toneValue={summary.totals.risk}
        />
        <SummaryMetric
          label="Balance garantizado"
          value={formatSignedCurrencyAmount(summary.totals.guaranteedBalance)}
          toneValue={summary.totals.guaranteedBalance}
        />
        <SummaryMetric
          label="Yield estimado"
          value={formatFixedPercentage(summary.totals.yield)}
          toneValue={summary.totals.yield}
        />
      </div>

      <div className="max-w-full overflow-x-auto rounded-md border [contain:layout_paint]">
        <Table className="w-full table-fixed border-separate border-spacing-0 text-xs">
          <colgroup>
            <col />
            <col className="w-[112px]" />
            <col className="w-[112px]" />
            <col className="w-[112px]" />
            <col className="w-[92px]" />
          </colgroup>
          <TableHeader>
            <TableRow className="border-border/70 bg-muted/40 hover:bg-muted/40">
              <TableHead className={headClassName}>Resultado posible</TableHead>
              <TableHead className={numericHeadClassName}>
                Apuesta principal
              </TableHead>
              <TableHead className={numericHeadClassName}>Cobertura</TableHead>
              <TableHead className={numericHeadClassName}>
                Balance estimado
              </TableHead>
              <TableHead className={numericHeadClassName}>
                Yield estimado
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <ScenarioResultRow
              label="Gana la apuesta principal"
              mainValue={summary.mainWins.mainProfit}
              hedgeValue={summary.mainWins.hedge1Risk}
              balance={summary.mainWins.balance}
              yieldValue={summary.mainWins.yield}
            />
            <ScenarioResultRow
              label="Gana la cobertura"
              mainValue={summary.hedge1Wins.mainRisk}
              hedgeValue={summary.hedge1Wins.hedge1Profit}
              balance={summary.hedge1Wins.balance}
              yieldValue={summary.hedge1Wins.yield}
            />
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  toneValue,
}: {
  label: string;
  value: string;
  toneValue?: number;
}) {
  return (
    <div className="bg-muted/20 min-w-0 rounded-md border px-2 py-1.5">
      <div className="text-muted-foreground truncate text-[11px] font-medium">
        {label}
      </div>
      <div
        className={cn(
          "truncate text-right text-xs font-semibold tabular-nums",
          toneValue !== undefined && getSignedMetricToneClass(toneValue)
        )}
        title={value}
      >
        {value}
      </div>
    </div>
  );
}

function ScenarioResultRow({
  label,
  mainValue,
  hedgeValue,
  balance,
  yieldValue,
}: {
  label: string;
  mainValue: number;
  hedgeValue: number;
  balance: number;
  yieldValue: number;
}) {
  return (
    <TableRow className="hover:bg-muted/20">
      <TableCell className={cn(cellClassName, "font-medium")}>
        {label}
      </TableCell>
      <TableCell
        className={cn(
          numericCellClassName,
          "font-semibold",
          getSignedMetricToneClass(mainValue)
        )}
      >
        {formatSignedCurrencyAmount(mainValue)}
      </TableCell>
      <TableCell
        className={cn(
          numericCellClassName,
          "font-semibold",
          getSignedMetricToneClass(hedgeValue)
        )}
      >
        {formatSignedCurrencyAmount(hedgeValue)}
      </TableCell>
      <TableCell
        className={cn(
          numericCellClassName,
          "font-semibold",
          getSignedMetricToneClass(balance)
        )}
      >
        {formatSignedCurrencyAmount(balance)}
      </TableCell>
      <TableCell
        className={cn(
          numericCellClassName,
          "font-semibold",
          getSignedMetricToneClass(yieldValue)
        )}
      >
        {formatFixedPercentage(yieldValue)}
      </TableCell>
    </TableRow>
  );
}
