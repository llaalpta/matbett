"use client";

import { getLabel, promotionStatusOptions } from "@matbett/shared";
import type { PromotionEntity } from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedPercentage,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import {
  flattenPromotionRewards,
  getPromotionRewardCount,
} from "./promotion-list.types";
import { PromotionActions } from "./PromotionActions";

export function usePromotionTableColumns(
  bookmakerAccountLabelById: Map<string, string>
) {
  return useMemo<Array<ColumnDef<PromotionEntity>>>(
    () => [
      {
        id: "expand",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { minWidth: 56 }) },
        cell: ({ row }) =>
          flattenPromotionRewards(row.original).length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => {
                row.toggleExpanded();
              }}
              aria-label={
                row.getIsExpanded()
                  ? "Ocultar recompensas de la promoción"
                  : "Ver recompensas de la promoción"
              }
              title={
                row.getIsExpanded()
                  ? "Ocultar recompensas de la promoción"
                  : "Ver recompensas de la promoción"
              }
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          ) : (
            <span className="block h-7 w-7" aria-hidden="true" />
          ),
      },
      {
        accessorKey: "timeframeStart",
        header: "Inicio",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => (
          <div
            className={compactTableCellClassName("date", "font-medium")}
            title={
              row.original.timeframeStart
                ? formatDate(row.original.timeframeStart)
                : "Sin resolver"
            }
          >
            {row.original.timeframeStart
              ? formatDate(row.original.timeframeStart)
              : "Sin resolver"}
          </div>
        ),
      },
      {
        accessorKey: "timeframeEnd",
        header: "Fin",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date", { minWidth: 112 }) },
        cell: ({ row }) => {
          const label = row.original.timeframeEnd
            ? formatDate(row.original.timeframeEnd)
            : "Sin fecha de fin";

          return (
            <div className={compactTableCellClassName("date")} title={label}>
              {label}
            </div>
          );
        },
      },
      {
        accessorKey: "name",
        header: "Promoción",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("identity", { minWidth: 220 }) },
        cell: ({ row }) => (
          <div className="truncate font-medium" title={row.original.name}>
            {row.original.name}
          </div>
        ),
      },
      {
        id: "account",
        header: "Casa / cuenta",
        meta: { table: dataTableColumnMeta("description", { minWidth: 190 }) },
        cell: ({ row }) => {
          const label =
            bookmakerAccountLabelById.get(
              row.original.bookmakerAccountId ?? ""
            ) ??
            `${row.original.bookmaker}${row.original.bookmakerAccountIdentifier ? ` · ${row.original.bookmakerAccountIdentifier}` : ""}`;

          return (
            <div className="truncate font-normal" title={label}>
              {label}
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
              getLabel(promotionStatusOptions, row.original.status)
            )}
            title={getLabel(promotionStatusOptions, row.original.status)}
          />
        ),
      },
      {
        id: "rewardsCount",
        header: "Recompensas",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count", { minWidth: 108 }) },
        cell: ({ row }) => (
          <div className="text-center font-medium tabular-nums">
            {getPromotionRewardCount(row.original)}
          </div>
        ),
      },
      {
        accessorKey: "totalLegs",
        header: "Apuestas realizadas",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count", { minWidth: 128 }) },
        cell: ({ row }) => (
          <div className="text-center font-medium tabular-nums">
            {row.original.totalLegs ?? 0}
          </div>
        ),
      },
      {
        accessorKey: "totalDeposits",
        header: "Depósitos",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <div className="text-center font-medium tabular-nums">
            {row.original.totalDeposits ?? 0}
          </div>
        ),
      },
      {
        accessorKey: "totalStake",
        header: "Stake",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatCurrencyAmount(row.original.totalStake ?? 0)}
          />
        ),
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
        accessorKey: "aggregateYield",
        header: "Yield",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("percent") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatFixedPercentage(row.original.aggregateYield ?? 0)}
          />
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { minWidth: 64 }) },
        cell: ({ row }) => <PromotionActions promotionId={row.original.id} />,
      },
    ],
    [bookmakerAccountLabelById]
  );
}
