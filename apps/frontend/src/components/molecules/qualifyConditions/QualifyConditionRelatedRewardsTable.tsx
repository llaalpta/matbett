"use client";

import {
  getLabel,
  phaseStatusOptions,
  promotionStatusOptions,
  rewardStatusOptions,
  rewardTypeOptions,
  type QualifyConditionEntity,
} from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableActionButton } from "@/components/ui/table-action-button";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { formatPhaseContextLabel } from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

type LinkedRewardRow = QualifyConditionEntity["linkedRewards"][number];

type QualifyConditionRelatedRewardsTableProps = {
  rewards: LinkedRewardRow[];
  promotionId?: string;
  promotionName?: string | null;
};

function getRewardPhaseLabel(
  reward: LinkedRewardRow,
  promotionName?: string | null
) {
  return (
    formatPhaseContextLabel({
      phaseName: reward.phaseName,
      phaseIndex: reward.phaseIndex,
      promotionName,
    }) ?? "Sin fase"
  );
}

export function QualifyConditionRelatedRewardsTable({
  rewards,
  promotionId,
  promotionName,
}: QualifyConditionRelatedRewardsTableProps) {
  const columns = useMemo<Array<ColumnDef<LinkedRewardRow>>>(
    () => [
      {
        accessorKey: "type",
        header: "Recompensa",
        meta: { table: dataTableColumnMeta("label", { minWidth: 120 }) },
        cell: ({ row }) => {
          const rewardLabel = getLabel(rewardTypeOptions, row.original.type);

          return (
            <div className="min-w-0">
              <div className="truncate font-medium" title={rewardLabel}>
                {rewardLabel}
              </div>
              {promotionName ? (
                <div
                  className="text-muted-foreground truncate text-[11px]"
                  title={promotionName}
                >
                  {promotionName}
                </div>
              ) : null}
            </div>
          );
        },
      },
      {
        id: "phase",
        header: "Fase",
        meta: { table: dataTableColumnMeta("label", { minWidth: 88 }) },
        cell: ({ row }) => {
          const phaseLabel = getRewardPhaseLabel(row.original, promotionName);

          return (
            <div className="truncate tabular-nums" title={phaseLabel}>
              {phaseLabel}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Estado recompensa",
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
        accessorKey: "phaseStatus",
        header: "Estado fase",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.phaseStatus}
            label={getCompactStatusLabel(
              row.original.phaseStatus,
              getLabel(phaseStatusOptions, row.original.phaseStatus)
            )}
            title={getLabel(phaseStatusOptions, row.original.phaseStatus)}
          />
        ),
      },
      {
        accessorKey: "promotionStatus",
        header: "Estado promoción",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.promotionStatus}
            label={getCompactStatusLabel(
              row.original.promotionStatus,
              getLabel(promotionStatusOptions, row.original.promotionStatus)
            )}
            title={getLabel(
              promotionStatusOptions,
              row.original.promotionStatus
            )}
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
    [promotionName]
  );

  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">Recompensas asociadas</h2>
            <p className="text-muted-foreground text-sm">
              Recompensas y estados padre que condicionan la edición o el
              tracking de esta condición.
            </p>
          </div>
          {promotionId ? (
            <Link href={`/promotions/${promotionId}`}>
              <Button type="button" variant="outline" size="sm">
                Ver promoción
              </Button>
            </Link>
          ) : null}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={rewards}
        getRowId={(reward) => reward.id}
        showFooter={false}
        variant="embedded"
        widthMode="intrinsic"
        surface="subtle"
        emptyState={
          <EmptyState
            title="Sin recompensas asociadas"
            description="No se encontraron recompensas asociadas dentro de la promoción actual."
            className="min-h-[120px] border-none px-0 py-0"
          />
        }
      />
    </section>
  );
}
