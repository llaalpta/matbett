"use client";

import {
  getLabel,
  phaseStatusOptions,
  promotionStatusOptions,
  type PromotionEntity,
  type RewardEntity,
} from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableActionButton } from "@/components/ui/table-action-button";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import { formatPhaseContextLabel } from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

type RewardPromotionContextTableProps = {
  reward: RewardEntity;
  promotion?: PromotionEntity | null;
};

type RewardPromotionContextRow = {
  id: string;
  promotionId?: string;
  promotionName: string;
  phaseLabel: string;
  accountLabel: string;
  phaseStatus?: PromotionEntity["phases"][number]["status"];
  promotionStatus?: PromotionEntity["status"];
};

function buildContextRow(
  reward: RewardEntity,
  promotion?: PromotionEntity | null
): RewardPromotionContextRow {
  const phaseIndex = promotion?.phases.findIndex(
    (phase) => phase.id === reward.phaseId
  );
  const phase =
    phaseIndex !== undefined && phaseIndex >= 0
      ? promotion?.phases[phaseIndex]
      : undefined;
  const promotionName =
    promotion?.name ?? reward.promotionName ?? "Promoción asociada";
  const phaseLabel =
    formatPhaseContextLabel({
      phaseName: phase?.name ?? reward.phaseName,
      phaseIndex:
        phaseIndex !== undefined && phaseIndex >= 0 ? phaseIndex : undefined,
      promotionName,
    }) ?? "Sin fase";

  return {
    id: reward.id,
    promotionId: promotion?.id ?? reward.promotionId,
    promotionName,
    phaseLabel,
    accountLabel: promotion
      ? formatBookmakerAccountLabel(promotion)
      : "Cuenta no disponible",
    phaseStatus: phase?.status,
    promotionStatus: promotion?.status,
  };
}

export function RewardPromotionContextTable({
  reward,
  promotion,
}: RewardPromotionContextTableProps) {
  const row = useMemo(
    () => buildContextRow(reward, promotion),
    [promotion, reward]
  );
  const columns = useMemo<Array<ColumnDef<RewardPromotionContextRow>>>(
    () => [
      {
        accessorKey: "promotionName",
        header: "Promoción",
        meta: { table: dataTableColumnMeta("identity") },
        cell: ({ row }) => (
          <div
            className="truncate font-medium"
            title={row.original.promotionName}
          >
            {row.original.promotionName}
          </div>
        ),
      },
      {
        accessorKey: "phaseLabel",
        header: "Fase",
        meta: { table: dataTableColumnMeta("label", { minWidth: 88 }) },
        cell: ({ row }) => (
          <div
            className="truncate tabular-nums"
            title={row.original.phaseLabel}
          >
            {row.original.phaseLabel}
          </div>
        ),
      },
      {
        accessorKey: "accountLabel",
        header: "Casa / cuenta",
        meta: { table: dataTableColumnMeta("description") },
        cell: ({ row }) => (
          <div className="truncate" title={row.original.accountLabel}>
            {row.original.accountLabel}
          </div>
        ),
      },
      {
        accessorKey: "promotionStatus",
        header: "Estado promoción",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) =>
          row.original.promotionStatus ? (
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
          ) : (
            <span className="text-muted-foreground">Sin dato</span>
          ),
      },
      {
        accessorKey: "phaseStatus",
        header: "Estado fase",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) =>
          row.original.phaseStatus ? (
            <StatusBadge
              status={row.original.phaseStatus}
              label={getCompactStatusLabel(
                row.original.phaseStatus,
                getLabel(phaseStatusOptions, row.original.phaseStatus)
              )}
              title={getLabel(phaseStatusOptions, row.original.phaseStatus)}
            />
          ) : (
            <span className="text-muted-foreground">Sin dato</span>
          ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <div className="flex justify-end">
            {row.original.promotionId ? (
              <Link href={`/promotions/${row.original.promotionId}`}>
                <TableActionButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  label="Abrir promoción"
                  tooltip="Abrir promoción"
                  icon={<Eye className="h-4 w-4" />}
                />
              </Link>
            ) : null}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-base font-semibold">Contexto promocional</h2>
        <p className="text-muted-foreground text-sm">
          Promoción, fase y cuenta desde las que se gestiona esta recompensa.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={[row]}
        getRowId={(context) => context.id}
        showFooter={false}
        variant="embedded"
        widthMode="intrinsic"
        surface="subtle"
        emptyState={
          <EmptyState
            title="Sin contexto promocional"
            description="No se encontró la promoción asociada a esta recompensa."
            className="min-h-[120px] border-none px-0 py-0"
          />
        }
      />
    </section>
  );
}
