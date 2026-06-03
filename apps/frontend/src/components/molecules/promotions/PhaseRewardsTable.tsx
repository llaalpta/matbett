"use client";

import {
  getLabel,
  rewardStatusOptions,
  rewardTypeOptions,
  type RewardEntity,
} from "@matbett/shared";
import type { ColumnDef, Row } from "@tanstack/react-table";
import { Eye, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { RelatedEntityEmptyState } from "@/components/ui/related-entity-empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableActionButton } from "@/components/ui/table-action-button";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  formatCurrencyAmount,
  formatFixedPercentage,
} from "@/utils/formatters";
import {
  getRewardQualifySummary,
  getRewardUsageSummary,
} from "@/utils/rewards";
import { getCompactStatusLabel } from "@/utils/statusLabels";

type PhaseRewardsTableProps = {
  rewards: RewardEntity[];
  phaseId?: string;
  promotionId?: string;
  canAddReward: boolean;
  addRewardDisabledReason?: string;
  title?: string;
  description?: string;
};

function getMetricTone(value: number | null | undefined) {
  if ((value ?? 0) > 0) {
    return "positive";
  }

  if ((value ?? 0) < 0) {
    return "negative";
  }

  return "neutral";
}

function PhaseRewardMobileRow({ row }: { row: Row<RewardEntity> }) {
  const reward = row.original;
  const qualifySummary = getRewardQualifySummary(reward);
  const usageSummary = getRewardUsageSummary(reward);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className="truncate font-medium"
            title={getLabel(rewardTypeOptions, reward.type)}
          >
            {getLabel(rewardTypeOptions, reward.type)}
          </div>
          <div className="text-muted-foreground mt-0.5 text-[11px]">
            {formatCurrencyAmount(reward.value ?? 0)}
          </div>
        </div>
        <Link href={`/rewards/${reward.id}`}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            aria-label="Abrir recompensa"
            title="Abrir recompensa"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={reward.status}
          label={getCompactStatusLabel(
            reward.status,
            getLabel(rewardStatusOptions, reward.status)
          )}
          title={getLabel(rewardStatusOptions, reward.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          Calificación {qualifySummary.primary}
        </span>
        <span className="text-muted-foreground text-[11px]">
          Uso {usageSummary.primary}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1 text-[11px]">
        <div>
          <div className="text-muted-foreground">Stake</div>
          <TableMetricValue
            value={formatCurrencyAmount(reward.totalStake ?? 0)}
            className="text-left"
          />
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <TableMetricValue
            value={formatCurrencyAmount(reward.totalBalance)}
            className="text-left"
            tone={getMetricTone(reward.totalBalance)}
          />
        </div>
        <div>
          <div className="text-muted-foreground">Yield</div>
          <TableMetricValue
            value={formatFixedPercentage(reward.aggregateYield ?? 0)}
            className="text-left"
          />
        </div>
      </div>
    </article>
  );
}

export function PhaseRewardsTable({
  rewards,
  phaseId,
  promotionId,
  canAddReward,
  addRewardDisabledReason,
  title = "Recompensas de la fase",
  description,
}: PhaseRewardsTableProps) {
  const columns = useMemo<Array<ColumnDef<RewardEntity>>>(
    () => [
      {
        accessorKey: "type",
        header: "Tipo",
        meta: { table: dataTableColumnMeta("label", { minWidth: 120 }) },
        cell: ({ row }) => (
          <div className="truncate font-medium">
            {getLabel(rewardTypeOptions, row.original.type)}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Estado",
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
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatCurrencyAmount(row.original.value ?? 0)}
          />
        ),
      },
      {
        id: "qualifyConditions",
        header: "Condiciones",
        meta: { table: dataTableColumnMeta("label", { minWidth: 112 }) },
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
        id: "usage",
        header: "Uso",
        meta: { table: dataTableColumnMeta("description", { minWidth: 150 }) },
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
        accessorKey: "totalStake",
        header: "Stake",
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
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatCurrencyAmount(row.original.totalBalance)}
            tone={getMetricTone(row.original.totalBalance)}
          />
        ),
      },
      {
        accessorKey: "aggregateYield",
        header: "Yield",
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
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Link href={`/rewards/${row.original.id}`}>
              <TableActionButton
                type="button"
                variant="ghost"
                size="sm"
                label="Abrir recompensa"
                tooltip="Abrir recompensa"
                icon={<Eye className="h-4 w-4" />}
              />
            </Link>
          </div>
        ),
      },
    ],
    []
  );

  const hasPersistedContext = Boolean(phaseId && promotionId);
  const hasRewards = rewards.length > 0;
  const canCreate = canAddReward && hasPersistedContext;
  const canShowAddAction = hasPersistedContext;
  const countDescription = `${rewards.length} recompensa${rewards.length === 1 ? "" : "s"} registrada${rewards.length === 1 ? "" : "s"}.`;
  const addRewardAction =
    canCreate && phaseId && promotionId ? (
      <Link
        href={`/rewards/new/from-phase/${phaseId}?promotionId=${promotionId}`}
      >
        <Button type="button" variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Añadir recompensa
        </Button>
      </Link>
    ) : canShowAddAction ? (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled
        title={addRewardDisabledReason}
      >
        <Plus className="mr-2 h-4 w-4" />
        Añadir recompensa
      </Button>
    ) : null;

  if (!hasRewards) {
    return (
      <section>
        {hasPersistedContext ? (
          <RelatedEntityEmptyState
            title="Sin recompensas registradas"
            description="Añade una recompensa cuando esta promoción tenga saldo promocional, freebet u otro beneficio que gestionar."
            action={addRewardAction}
          />
        ) : (
          <RelatedEntityEmptyState
            title="Guarda la promoción para añadir recompensas"
            description="Después podrás añadir recompensas desde el detalle de la promoción."
          />
        )}
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-muted-foreground text-sm">
            {description ?? countDescription}
          </p>
        </div>

        {addRewardAction}
      </div>

      <DataTable
        columns={columns}
        data={rewards}
        getRowId={(reward) => reward.id}
        showFooter={false}
        variant="embedded"
        widthMode="intrinsic"
        surface="subtle"
        renderMobileRow={(row) => <PhaseRewardMobileRow row={row} />}
      />
    </section>
  );
}
