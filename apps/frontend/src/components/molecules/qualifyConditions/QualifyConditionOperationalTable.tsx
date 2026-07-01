"use client";

import type {
  QualifyConditionEntity,
  QualifyConditionListInput,
} from "@matbett/shared";
import {
  getLabel,
  qualifyConditionStatusOptions,
  qualifyConditionTypeOptions,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronRight, FolderKanban } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable, dataTableWidthPresets } from "@/components/ui/data-table";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { usePromotions } from "@/hooks/api/usePromotions";
import { useQualifyConditions } from "@/hooks/api/useQualifyConditions";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import { formatDate } from "@/utils/formatters";
import {
  getQualifyConditionParentSummary,
  getQualifyConditionSummary,
  getQualifyTrackingSummary,
} from "@/utils/qualifyConditions";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import { defaultQualifyConditionFilters } from "./qualify-condition-table.types";
import { QualifyConditionActions } from "./QualifyConditionActions";
import { QualifyConditionFiltersToolbar } from "./QualifyConditionFiltersToolbar";
import { QualifyConditionMobileRow } from "./QualifyConditionMobileRow";
import { QualifyConditionTrackingPanel } from "./QualifyConditionTrackingPanel";

export function QualifyConditionOperationalTable({
  fixedRewardId,
  showFilters = true,
  hideParentColumn = false,
  showRewardAction = true,
  showFooter = true,
  pageSize = 20,
  variant = "default",
  fitViewport = false,
  emptyState,
}: {
  fixedRewardId?: string;
  showFilters?: boolean;
  hideParentColumn?: boolean;
  showRewardAction?: boolean;
  showFooter?: boolean;
  pageSize?: number;
  variant?: "default" | "embedded";
  fitViewport?: boolean;
  emptyState?: ReactNode;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "timeframeEnd", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [filters, setFilters] = useState(defaultQualifyConditionFilters);

  const promotionsQuery = usePromotions({
    pageIndex: 0,
    pageSize: 100,
  });
  const bookmakerAccountsQuery = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const queryInput: QualifyConditionListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    status:
      showFilters && filters.status !== "ALL" ? filters.status : undefined,
    type: showFilters && filters.type !== "ALL" ? filters.type : undefined,
    promotionId:
      showFilters && filters.promotionId !== "ALL"
        ? filters.promotionId
        : undefined,
    rewardId: fixedRewardId,
    globalFilter:
      showFilters && filters.globalFilter.trim()
        ? filters.globalFilter.trim()
        : undefined,
  };

  const { data, isLoading, error, refetch } = useQualifyConditions(queryInput);

  const promotions = useMemo(
    () => promotionsQuery.data?.data ?? [],
    [promotionsQuery.data]
  );
  const bookmakerAccounts = useMemo(
    () => bookmakerAccountsQuery.data?.data ?? [],
    [bookmakerAccountsQuery.data]
  );
  const conditions = data?.data ?? [];
  const visibleConditions = fixedRewardId
    ? conditions.filter((condition) =>
        condition.linkedRewards.some((reward) => reward.id === fixedRewardId)
      )
    : conditions;
  const meta = data?.meta;
  const hasActiveFilters =
    showFilters &&
    (filters.status !== "ALL" ||
      filters.type !== "ALL" ||
      filters.promotionId !== "ALL" ||
      filters.globalFilter.trim().length > 0);

  const promotionDataById = useMemo(
    () =>
      new Map(
        promotions.map((promotion) => [
          promotion.id,
          {
            id: promotion.id,
            bookmakerAccountId: promotion.bookmakerAccountId,
          },
        ])
      ),
    [promotions]
  );
  const bookmakerAccountLabelById = useMemo(
    () =>
      new Map(
        bookmakerAccounts.map((account) => [
          account.id,
          formatBookmakerAccountLabel(account),
        ])
      ),
    [bookmakerAccounts]
  );

  const columns = useMemo<Array<ColumnDef<QualifyConditionEntity>>>(() => {
    const baseColumns: Array<ColumnDef<QualifyConditionEntity>> = [
      {
        id: "expand",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) =>
          row.original.trackingStats.totalParticipations > 0 ? (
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
                  ? "Ocultar apuestas o depósitos relacionados"
                  : "Ver apuestas o depósitos relacionados"
              }
              title={
                row.getIsExpanded()
                  ? "Ocultar apuestas o depósitos relacionados"
                  : "Ver apuestas o depósitos relacionados"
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
        cell: ({ row }) => {
          const label = row.original.timeframeStart
            ? formatDate(row.original.timeframeStart)
            : "Sin resolver";

          return (
            <div className={compactTableCellClassName("date")} title={label}>
              {label}
            </div>
          );
        },
      },
      {
        accessorKey: "timeframeEnd",
        header: "Fin",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => {
          const label = row.original.timeframeEnd
            ? formatDate(row.original.timeframeEnd)
            : "Sin resolver";

          return (
            <div className={compactTableCellClassName("date")} title={label}>
              {label}
            </div>
          );
        },
      },
    ];

    if (!hideParentColumn) {
      baseColumns.push({
        id: "parent",
        header: "Promoción / recompensa",
        meta: { table: dataTableColumnMeta("description", { minWidth: 180 }) },
        cell: ({ row }) => {
          const summary = getQualifyConditionParentSummary(row.original);

          return (
            <div className="truncate" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      });
    }

    baseColumns.push(
      {
        accessorKey: "type",
        header: "Tipo",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("label", { minWidth: 82 }) },
        cell: ({ row }) => {
          const label = getLabel(
            qualifyConditionTypeOptions,
            row.original.type
          );

          return (
            <div className="truncate" title={label}>
              {label}
            </div>
          );
        },
      },
      {
        id: "details",
        header: "Detalles de la condición",
        meta: { table: dataTableColumnMeta("description", { minWidth: 190 }) },
        cell: ({ row }) => {
          const summary = getQualifyConditionSummary(row.original);

          return (
            <div className="truncate" title={summary.primary}>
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
              getLabel(qualifyConditionStatusOptions, row.original.status)
            )}
            title={getLabel(qualifyConditionStatusOptions, row.original.status)}
          />
        ),
      },
      {
        id: "tracking",
        header: "Progreso",
        meta: { table: dataTableColumnMeta("label", { minWidth: 96 }) },
        cell: ({ row }) => {
          const summary = getQualifyTrackingSummary(row.original);

          return (
            <div className="min-w-0">
              <div className="truncate" title={summary.label}>
                {summary.label}
              </div>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 2 }) },
        cell: ({ row }) => (
          <QualifyConditionActions
            condition={row.original}
            promotionData={promotionDataById.get(row.original.promotionId)}
            showRewardAction={showRewardAction}
          />
        ),
      }
    );

    return baseColumns;
  }, [hideParentColumn, promotionDataById, showRewardAction]);

  const toolbar = showFilters ? (
    <QualifyConditionFiltersToolbar
      filters={filters}
      promotions={promotions}
      pagination={pagination}
      setFilters={setFilters}
      setPagination={setPagination}
      setSorting={setSorting}
    />
  ) : undefined;

  const blockingError =
    error && !data
      ? error
      : promotionsQuery.error && !promotionsQuery.data
        ? promotionsQuery.error
        : bookmakerAccountsQuery.error && !bookmakerAccountsQuery.data
          ? bookmakerAccountsQuery.error
          : null;

  if (blockingError) {
    return (
      <CenteredErrorState
        error={blockingError}
        fallbackMessage="No se pudieron cargar las condiciones de calificación."
        onRetry={() => {
          void refetch();
          void promotionsQuery.refetch();
          void bookmakerAccountsQuery.refetch();
        }}
        className={variant === "embedded" ? "min-h-[180px]" : undefined}
      />
    );
  }

  return (
    <DataTable
      fitViewport={fitViewport}
      columns={columns}
      data={visibleConditions}
      sorting={sorting}
      onSortingChange={setSorting}
      pagination={pagination}
      onPaginationChange={setPagination}
      rowCount={meta?.rowCount}
      pageCount={meta?.pageCount}
      isLoading={isLoading}
      getRowId={(condition) => condition.id}
      getRowCanExpand={(row) =>
        row.original.trackingStats.totalParticipations > 0
      }
      renderExpandedRow={(row) => (
        <QualifyConditionTrackingPanel
          condition={row.original}
          bookmakerAccountLabelById={bookmakerAccountLabelById}
        />
      )}
      renderMobileRow={(row) => (
        <QualifyConditionMobileRow
          row={row}
          promotionData={promotionDataById.get(row.original.promotionId)}
          showRewardAction={showRewardAction}
        />
      )}
      toolbar={toolbar}
      variant={variant}
      widthMode={variant === "embedded" ? "intrinsic" : "capped"}
      cappedWidthPx={dataTableWidthPresets.wide}
      allowWidthToggle={variant !== "embedded"}
      widthPreferenceKey="qualify-conditions:index"
      surface={variant === "embedded" ? "subtle" : "bordered"}
      showFooter={showFooter}
      emptyState={
        emptyState ?? (
          <OperationalEmptyState
            isFiltered={hasActiveFilters}
            emptyTitle="No hay condiciones de calificación"
            emptyDescription="Las condiciones registradas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
            icon={FolderKanban}
            action={
              <Link href="/promotions">
                <Button>
                  <FolderKanban className="mr-2 h-4 w-4" />
                  Gestionar promociones
                </Button>
              </Link>
            }
            className="min-h-[220px] border-none px-0 py-0"
          />
        )
      }
    />
  );
}
