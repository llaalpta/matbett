"use client";

import { getLabel, rewardStatusOptions } from "@matbett/shared";
import type { PromotionEntity } from "@matbett/shared";
import { Eye } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { cn } from "@/lib/utils";
import {
  formatCurrencyAmount,
  formatFixedPercentage,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import {
  getPromotionPhaseSummary,
  getPromotionRewardQualifySummary,
  getPromotionRewardStatusLabel,
  getPromotionRewardTypeLabel,
  getPromotionRewardUsageFollowUp,
} from "./promotion-display.helpers";
import { flattenPromotionRewards } from "./promotion-list.types";

export function PromotionExpandedPanel({
  promotion,
}: {
  promotion: PromotionEntity;
}) {
  const rewardRows = flattenPromotionRewards(promotion);
  const headerClassName =
    "text-muted-foreground h-auto border-l border-border/30 px-2 py-1 text-left text-[11px] font-medium tracking-[0.03em] first:border-l-0";
  const cellClassName =
    "border-l border-border/30 px-2 py-1 align-top first:border-l-0";

  if (rewardRows.length === 0) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        Esta promoción todavía no tiene recompensas persistidas.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="text-muted-foreground px-0.5 text-[11px] font-medium tracking-[0.03em]">
        Recompensas de la promoción
      </div>
      <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
        <Table className="min-w-full table-fixed text-xs">
          <colgroup>
            <col />
            <col className="w-[16%]" />
            <col className="w-[96px]" />
            <col className="w-[112px]" />
            <col className="w-[16%]" />
            <col />
            <col className="w-[96px]" />
            <col className="w-[96px]" />
            <col className="w-[84px]" />
            <col className="w-[48px]" />
          </colgroup>
          <TableHeader className="bg-muted/25">
            <TableRow className="border-b hover:bg-transparent">
              <TableHead className={headerClassName}>Tipo</TableHead>
              <TableHead className={headerClassName}>Fase</TableHead>
              <TableHead className={cn(headerClassName, "text-right")}>
                Valor
              </TableHead>
              <TableHead className={headerClassName}>Estado</TableHead>
              <TableHead className={headerClassName}>Calificación</TableHead>
              <TableHead className={headerClassName}>Uso</TableHead>
              <TableHead className={cn(headerClassName, "text-right")}>
                Stake
              </TableHead>
              <TableHead className={cn(headerClassName, "text-right")}>
                Balance
              </TableHead>
              <TableHead className={cn(headerClassName, "text-right")}>
                Yield
              </TableHead>
              <TableHead className={headerClassName} />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rewardRows.map(({ phaseId, phaseName, phaseIndex, reward }) => {
              const qualify = getPromotionRewardQualifySummary(reward);
              const usage = getPromotionRewardUsageFollowUp(reward);
              const phaseSummary = getPromotionPhaseSummary(
                promotion.name,
                phaseName,
                phaseIndex
              );
              const rewardTypeLabel = getPromotionRewardTypeLabel(reward);

              return (
                <TableRow
                  key={`${phaseId}-${reward.id}`}
                  className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
                >
                  <TableCell className={cellClassName}>
                    <div
                      className="min-w-0 truncate font-medium"
                      title={rewardTypeLabel}
                    >
                      {rewardTypeLabel}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="min-w-0 truncate font-medium"
                      title={phaseSummary.primary}
                    >
                      {phaseSummary.primary}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <TableMetricValue
                      value={formatCurrencyAmount(reward.value ?? 0)}
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <StatusBadge
                      status={reward.status}
                      label={getCompactStatusLabel(
                        reward.status,
                        getLabel(rewardStatusOptions, reward.status)
                      )}
                      title={getPromotionRewardStatusLabel(reward)}
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="min-w-0 truncate font-medium"
                      title={qualify.primary}
                    >
                      {qualify.primary}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="min-w-0 truncate font-medium"
                      title={usage.primary}
                    >
                      {usage.primary}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <TableMetricValue
                      value={formatCurrencyAmount(reward.totalStake ?? 0)}
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <TableMetricValue
                      value={formatCurrencyAmount(reward.totalBalance)}
                      tone={
                        reward.totalBalance > 0
                          ? "positive"
                          : reward.totalBalance < 0
                            ? "negative"
                            : "neutral"
                      }
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <TableMetricValue
                      value={formatFixedPercentage(reward.aggregateYield ?? 0)}
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <Link href={`/rewards/${reward.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        title="Abrir recompensa"
                        aria-label="Abrir recompensa"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
