"use client";

import {
  isCalculatedBetScenario,
  isCombinedThreeLinesScenario,
  isCombinedTwoLinesScenario,
  isDutchingThreeOptionsScenario,
  isDutchingTwoOptionsScenario,
  isUnmatchedScenario,
} from "@matbett/shared";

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
  scenarioId?: string;
  mainLeg: BetBatchFormValues["legs"][number] | undefined;
  hedge1Leg: BetBatchFormValues["legs"][number] | undefined;
  hedge2Leg: BetBatchFormValues["legs"][number] | undefined;
  hedge3Leg: BetBatchFormValues["legs"][number] | undefined;
};

const headClassName =
  "text-muted-foreground h-8 px-2 py-1.5 text-left text-[11px] font-semibold";
const numericHeadClassName = cn(headClassName, "text-right");
const cellClassName = "px-2 py-1.5 text-xs";
const numericCellClassName = cn(cellClassName, "text-right tabular-nums");

export function BetBatchScenarioOutcomeTable({
  summary,
  scenarioId,
  hedge1Leg,
  hedge2Leg,
  hedge3Leg,
}: BetBatchScenarioOutcomeTableProps) {
  const hasHedge2 = Boolean(
    hedge2Leg && summary.totals.hedge2Stake !== undefined
  );
  const hasHedge3 = Boolean(
    hedge3Leg && summary.totals.hedge3Stake !== undefined
  );
  const calculatedScenarioId = isCalculatedBetScenario(scenarioId)
    ? scenarioId
    : undefined;
  const isCombinedScenario = calculatedScenarioId
    ? isCombinedTwoLinesScenario(calculatedScenarioId) ||
      isCombinedThreeLinesScenario(calculatedScenarioId)
    : false;
  const isDutchingScenario = calculatedScenarioId
    ? isDutchingTwoOptionsScenario(calculatedScenarioId) ||
      isDutchingThreeOptionsScenario(calculatedScenarioId)
    : false;
  const isDutchingThreeOptionsScenarioId = calculatedScenarioId
    ? isDutchingThreeOptionsScenario(calculatedScenarioId)
    : false;
  const isUnmatchedScenarioId = calculatedScenarioId
    ? isUnmatchedScenario(calculatedScenarioId)
    : false;
  const mainLabel = isCombinedScenario ? "Combinada" : "Apuesta principal";
  const hedge1Label = isCombinedScenario
    ? "Cobertura línea 1"
    : isDutchingScenario
      ? "Segunda apuesta"
      : "Cobertura";
  const hedge1StakeLabel = isCombinedScenario
    ? "Stake cobertura línea 1"
    : isUnmatchedScenarioId
      ? "Stake cobertura original"
      : isDutchingScenario
        ? "Stake segunda apuesta"
        : "Stake cobertura";
  const hedge2Label = isCombinedScenario
    ? "Cobertura línea 2"
    : isDutchingThreeOptionsScenarioId
      ? "Tercera apuesta"
      : "Ajuste";
  const hedge2StakeLabel = isCombinedScenario
    ? "Stake cobertura línea 2"
    : isDutchingThreeOptionsScenarioId
      ? "Stake tercera apuesta"
      : "Stake ajuste";
  const hedge3Label = isCombinedScenario ? "Cobertura línea 3" : "Ajuste 2";
  const hedge3StakeLabel = isCombinedScenario
    ? "Stake cobertura línea 3"
    : "Stake ajuste 2";
  const rows = summary.rows.length > 0 ? summary.rows : [];
  const hedge1StakeValue =
    isUnmatchedScenarioId && hedge1Leg
      ? hedge1Leg.stake
      : summary.totals.hedge1Stake;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        <SummaryMetric
          label="Stake principal"
          value={formatCurrencyAmount(summary.totals.mainStake)}
        />
        <SummaryMetric
          label={hedge1StakeLabel}
          value={formatCurrencyAmount(hedge1StakeValue)}
        />
        {isUnmatchedScenarioId ? (
          <SummaryMetric
            label="Stake igualado"
            value={formatCurrencyAmount(summary.totals.hedge1Stake)}
          />
        ) : null}
        {hasHedge2 ? (
          <SummaryMetric
            label={hedge2StakeLabel}
            value={formatCurrencyAmount(summary.totals.hedge2Stake ?? 0)}
          />
        ) : null}
        {hasHedge3 ? (
          <SummaryMetric
            label={hedge3StakeLabel}
            value={formatCurrencyAmount(summary.totals.hedge3Stake ?? 0)}
          />
        ) : null}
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
            <col className="w-28" />
            <col className="w-28" />
            {hasHedge2 ? <col className="w-28" /> : null}
            {hasHedge3 ? <col className="w-28" /> : null}
            <col className="w-28" />
            <col className="w-[92px]" />
          </colgroup>
          <TableHeader>
            <TableRow className="border-border/70 bg-muted/40 hover:bg-muted/40">
              <TableHead className={headClassName}>Resultado posible</TableHead>
              <TableHead className={numericHeadClassName}>
                {mainLabel}
              </TableHead>
              <TableHead className={numericHeadClassName}>
                {hedge1Label}
              </TableHead>
              {hasHedge2 ? (
                <TableHead className={numericHeadClassName}>
                  {hedge2Label}
                </TableHead>
              ) : null}
              {hasHedge3 ? (
                <TableHead className={numericHeadClassName}>
                  {hedge3Label}
                </TableHead>
              ) : null}
              <TableHead className={numericHeadClassName}>
                Balance estimado
              </TableHead>
              <TableHead className={numericHeadClassName}>
                Yield estimado
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <ScenarioResultRow
                key={row.key}
                label={row.label}
                mainValue={row.main}
                hedgeValue={row.hedge1}
                hedge2Value={hasHedge2 ? (row.hedge2 ?? 0) : undefined}
                hedge3Value={hasHedge3 ? (row.hedge3 ?? 0) : undefined}
                balance={row.balance}
                yieldValue={row.yield}
              />
            ))}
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
  hedge2Value,
  hedge3Value,
  balance,
  yieldValue,
}: {
  label: string;
  mainValue: number;
  hedgeValue: number;
  hedge2Value?: number;
  hedge3Value?: number;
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
      {hedge2Value !== undefined ? (
        <TableCell
          className={cn(
            numericCellClassName,
            "font-semibold",
            getSignedMetricToneClass(hedge2Value)
          )}
        >
          {formatSignedCurrencyAmount(hedge2Value)}
        </TableCell>
      ) : null}
      {hedge3Value !== undefined ? (
        <TableCell
          className={cn(
            numericCellClassName,
            "font-semibold",
            getSignedMetricToneClass(hedge3Value)
          )}
        >
          {formatSignedCurrencyAmount(hedge3Value)}
        </TableCell>
      ) : null}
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
