"use client";

import type { RewardEntity } from "@matbett/shared";
import {
  getLabel,
  getRewardNextQualifyDeadline,
  resolveTimeframeWindow,
  rewardStatusOptions,
} from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

import { StatusBadge } from "@/components/ui/status-badge";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  formatCurrencyAmount,
  formatDate,
  formatPhaseContextLabel,
} from "@/utils/formatters";
import {
  getRewardIdentitySummary,
  getRewardPromotionSummary,
  getRewardQualifySummary,
  getRewardUsageSummary,
} from "@/utils/rewards";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import type { RewardPromotionSummary } from "./reward-list.types";
import { RewardActions } from "./RewardActions";

export function getRewardPhaseSummary(
  reward: RewardEntity,
  promotionDataById: Map<string, RewardPromotionSummary>
) {
  const promotion = promotionDataById.get(reward.promotionId ?? "");
  const phases = promotion?.promotion?.phases ?? [];
  const phaseIndex = phases.findIndex((phase) => phase.id === reward.phaseId);
  const resolvedPhaseName =
    phaseIndex >= 0
      ? phases[phaseIndex]?.name?.trim()
      : reward.phaseName?.trim();

  if (phaseIndex >= 0) {
    return formatPhaseContextLabel({
      phaseName: resolvedPhaseName,
      phaseIndex,
      promotionName: promotion?.name ?? reward.promotionName,
    });
  }

  return formatPhaseContextLabel({
    phaseName: resolvedPhaseName,
    promotionName: promotion?.name ?? reward.promotionName,
  });
}

export function useRewardTableColumns(
  promotionDataById: Map<string, RewardPromotionSummary>
) {
  return useMemo<Array<ColumnDef<RewardEntity>>>(
    () => [
      {
        id: "promotion",
        header: "Promoción",
        meta: { table: dataTableColumnMeta("description", { minWidth: 180 }) },
        cell: ({ row }) => {
          const summary = getRewardPromotionSummary(
            row.original,
            getRewardPhaseSummary(row.original, promotionDataById)
          );

          return (
            <div className="truncate font-medium" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      },
      {
        accessorKey: "type",
        header: "Tipo de recompensa",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("identity", { minWidth: 140 }) },
        cell: ({ row }) => {
          const summary = getRewardIdentitySummary(row.original);

          return (
            <div className="truncate font-medium" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Estado",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            label={getCompactStatusLabel(
              row.original.status,
              getLabel(rewardStatusOptions, row.original.status)
            )}
            title={getLabel(rewardStatusOptions, row.original.status)}
          />
        ),
      },
      {
        accessorKey: "value",
        header: "Valor",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatCurrencyAmount(row.original.value ?? 0)}
          />
        ),
      },
      {
        accessorKey: "nextQualifyDeadline",
        header: "Calificación hasta",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date", { minWidth: 132 }) },
        cell: ({ row }) => {
          const promotion = promotionDataById.get(
            row.original.promotionId ?? ""
          )?.promotion;
          const deadline = getRewardNextQualifyDeadline(
            row.original,
            promotion
          );
          const label =
            deadline.state === "date" && deadline.date
              ? formatDate(deadline.date)
              : deadline.state === "no_qc"
                ? "Sin condiciones"
                : deadline.state === "closed"
                  ? "Cerrada"
                  : deadline.state === "open_ended"
                    ? "Sin fecha de fin"
                    : "Sin resolver";

          return (
            <div
              className={compactTableCellClassName("date", "font-medium")}
              title={label}
            >
              {label}
            </div>
          );
        },
      },
      {
        id: "qualify",
        header: "Condiciones",
        meta: { table: dataTableColumnMeta("description", { minWidth: 112 }) },
        cell: ({ row }) => {
          const summary = getRewardQualifySummary(row.original);

          return (
            <div className="truncate font-medium" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      },
      {
        accessorKey: "usageTimeframeEnd",
        header: "Uso hasta",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date", { minWidth: 112 }) },
        cell: ({ row }) => {
          const promotion = promotionDataById.get(
            row.original.promotionId ?? ""
          )?.promotion;
          const usageWindow = resolveTimeframeWindow(
            row.original.usageConditions.timeframe,
            promotion
          );
          const label = !usageWindow.resolved
            ? "Sin resolver"
            : usageWindow.end
              ? formatDate(usageWindow.end)
              : "Sin fecha de fin";

          return (
            <div className={compactTableCellClassName("date")} title={label}>
              {label}
            </div>
          );
        },
      },
      {
        id: "usage",
        header: "Uso",
        meta: { table: dataTableColumnMeta("description", { minWidth: 155 }) },
        cell: ({ row }) => {
          const summary = getRewardUsageSummary(row.original);

          return (
            <div className="truncate font-medium" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      },
      {
        accessorKey: "totalBalance",
        header: "Balance",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatCurrencyAmount(row.original.totalBalance)}
            tone={
              row.original.totalBalance > 0
                ? "positive"
                : row.original.totalBalance < 0
                  ? "negative"
                  : "neutral"
            }
          />
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions") },
        cell: ({ row }) => (
          <RewardActions
            reward={row.original}
            promotion={promotionDataById.get(row.original.promotionId ?? "")}
          />
        ),
      },
    ],
    [promotionDataById]
  );
}
