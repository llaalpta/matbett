"use client";

import { getLabel, rewardStatusOptions } from "@matbett/shared";
import type { PromotionEntity } from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";

import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableActionButton } from "@/components/ui/table-action-button";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { operationalTextClassNames } from "@/components/ui/typography";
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
  type RewardRow = (typeof rewardRows)[number];
  const columns: Array<ColumnDef<RewardRow>> = [
    {
      id: "type",
      header: "Tipo",
      meta: { table: dataTableColumnMeta("label", { minWidth: 120 }) },
      cell: ({ row }) => {
        const rewardTypeLabel = getPromotionRewardTypeLabel(
          row.original.reward
        );

        return (
          <div className="min-w-0 truncate font-medium" title={rewardTypeLabel}>
            {rewardTypeLabel}
          </div>
        );
      },
    },
    {
      id: "phase",
      header: "Fase",
      meta: { table: dataTableColumnMeta("label", { minWidth: 88 }) },
      cell: ({ row }) => {
        const phaseSummary = getPromotionPhaseSummary(
          promotion.name,
          row.original.phaseName,
          row.original.phaseIndex
        );

        return (
          <div
            className="min-w-0 truncate font-medium"
            title={phaseSummary.primary}
          >
            {phaseSummary.primary}
          </div>
        );
      },
    },
    {
      id: "value",
      header: "Valor",
      meta: { table: dataTableColumnMeta("money") },
      cell: ({ row }) => (
        <TableMetricValue
          value={formatCurrencyAmount(row.original.reward.value ?? 0)}
        />
      ),
    },
    {
      id: "status",
      header: "Estado",
      meta: { table: dataTableColumnMeta("status") },
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.reward.status}
          label={getCompactStatusLabel(
            row.original.reward.status,
            getLabel(rewardStatusOptions, row.original.reward.status)
          )}
          title={getPromotionRewardStatusLabel(row.original.reward)}
        />
      ),
    },
    {
      id: "qualify",
      header: "Calificación",
      meta: { table: dataTableColumnMeta("label", { minWidth: 96 }) },
      cell: ({ row }) => {
        const qualify = getPromotionRewardQualifySummary(row.original.reward);

        return (
          <div className="min-w-0 truncate font-medium" title={qualify.primary}>
            {qualify.primary}
          </div>
        );
      },
    },
    {
      id: "usage",
      header: "Uso",
      meta: { table: dataTableColumnMeta("description", { minWidth: 150 }) },
      cell: ({ row }) => {
        const usage = getPromotionRewardUsageFollowUp(row.original.reward);

        return (
          <div className="min-w-0 truncate font-medium" title={usage.primary}>
            {usage.primary}
          </div>
        );
      },
    },
    {
      id: "stake",
      header: "Stake",
      meta: { table: dataTableColumnMeta("money") },
      cell: ({ row }) => (
        <TableMetricValue
          value={formatCurrencyAmount(row.original.reward.totalStake ?? 0)}
        />
      ),
    },
    {
      id: "balance",
      header: "Balance",
      meta: { table: dataTableColumnMeta("money") },
      cell: ({ row }) => (
        <TableMetricValue
          value={formatCurrencyAmount(row.original.reward.totalBalance)}
          tone={
            row.original.reward.totalBalance > 0
              ? "positive"
              : row.original.reward.totalBalance < 0
                ? "negative"
                : "neutral"
          }
        />
      ),
    },
    {
      id: "yield",
      header: "Yield",
      meta: { table: dataTableColumnMeta("percent") },
      cell: ({ row }) => (
        <TableMetricValue
          value={formatFixedPercentage(row.original.reward.aggregateYield ?? 0)}
        />
      ),
    },
    {
      id: "actions",
      header: "",
      meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
      cell: ({ row }) => (
        <Link href={`/rewards/${row.original.reward.id}`}>
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Abrir recompensa"
            tooltip="Abrir recompensa"
            icon={<Eye className="h-4 w-4" />}
          />
        </Link>
      ),
    },
  ];

  if (rewardRows.length === 0) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        Esta promoción todavía no tiene recompensas registradas.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className={operationalTextClassNames.microLabel}>
        Recompensas de la promoción
      </div>
      <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
        <DataTable
          columns={columns}
          data={rewardRows}
          getRowId={(row) => `${row.phaseId}-${row.reward.id}`}
          variant="embedded"
          widthMode="intrinsic"
          surface="plain"
          showFooter={false}
        />
      </div>
    </div>
  );
}
