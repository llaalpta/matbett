"use client";

import type {
  QualifyConditionEntity,
  QualifyConditionListInput,
  QualifyConditionStatus,
  QualifyConditionType,
} from "@matbett/shared";
import {
  getQualifyConditionLifecyclePolicy,
  getLabel,
  qualifyConditionStatusOptions,
  qualifyConditionTypeOptions,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronRight,
  Eye,
  FolderKanban,
  Rows3,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositModal } from "@/components/molecules/DepositModal";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { useBetsByQualifyCondition } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useDepositsByQualifyCondition } from "@/hooks/api/useDeposits";
import { usePromotions } from "@/hooks/api/usePromotions";
import { useQualifyConditions } from "@/hooks/api/useQualifyConditions";
import { cn } from "@/lib/utils";
import type { RewardDepositQualifyConditionFormData } from "@/types/ui";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import { formatDate } from "@/utils/formatters";
import {
  getQualifyConditionParentSummary,
  getQualifyConditionSummary,
  getQualifyTrackingSummary,
} from "@/utils/qualifyConditions";
import { getCompactStatusLabel } from "@/utils/statusLabels";

type QualifyConditionFilters = {
  status: QualifyConditionStatus | "ALL";
  type: QualifyConditionType | "ALL";
  promotionId: string | "ALL";
  globalFilter: string;
};

type PromotionActionData = {
  id: string;
  bookmakerAccountId?: string;
};

const defaultFilters: QualifyConditionFilters = {
  status: "ALL",
  type: "ALL",
  promotionId: "ALL",
  globalFilter: "",
};

function isQualifyConditionStatusFilter(
  value: string
): value is QualifyConditionFilters["status"] {
  return (
    value === "ALL" ||
    qualifyConditionStatusOptions.some((option) => option.value === value)
  );
}

function isQualifyConditionTypeFilter(
  value: string
): value is QualifyConditionFilters["type"] {
  return (
    value === "ALL" ||
    qualifyConditionTypeOptions.some((option) => option.value === value)
  );
}

function getTrackingActionTooltip(reasons: string[]) {
  if (reasons.length === 0) {
    return undefined;
  }

  if (reasons.length === 1) {
    return reasons[0];
  }

  return `${reasons[0]} (+${reasons.length - 1} bloqueos más)`;
}

function QualifyConditionTrackingPanel({
  condition,
  bookmakerAccountLabelById,
}: {
  condition: QualifyConditionEntity;
  bookmakerAccountLabelById: Map<string, string>;
}) {
  const betsQuery = useBetsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });
  const depositsQuery = useDepositsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });

  const bets = betsQuery.data?.data ?? [];
  const deposits = depositsQuery.data?.data ?? [];
  const isLoading = betsQuery.isLoading || depositsQuery.isLoading;

  if (condition.type === "DEPOSIT") {
    if (isLoading) {
      return (
        <div className="text-muted-foreground px-1 py-1 text-[13px]">
          Cargando depósitos...
        </div>
      );
    }

    if (deposits.length === 0) {
      return (
        <div className="text-muted-foreground px-1 py-1 text-[13px]">
          No hay depósitos registrados para esta condición.
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        <div className="text-muted-foreground px-0.5 text-[11px] font-medium tracking-[0.03em]">
          Depósitos relacionados
        </div>
        <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
          <DepositTrackingTable deposits={deposits} />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        Cargando apuestas...
      </div>
    );
  }

  if (bets.length === 0) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        No hay apuestas registradas para esta condición.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="text-muted-foreground px-0.5 text-[11px] font-medium tracking-[0.03em]">
        Apuestas relacionadas
      </div>
      <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
        <BetTrackingTable
          bets={bets}
          bookmakerAccountLabelById={bookmakerAccountLabelById}
        />
      </div>
    </div>
  );
}

function QualifyConditionActions({
  condition,
  promotionData,
  showRewardAction,
}: {
  condition: QualifyConditionEntity;
  promotionData: PromotionActionData | undefined;
  showRewardAction: boolean;
}) {
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const primaryReward = condition.linkedRewards[0];
  const lifecycle = getQualifyConditionLifecyclePolicy({
    isPersisted: true,
    conditionType: condition.type,
    conditionStatus: condition.status,
    parents: condition.linkedRewards.map((reward) => ({
      rewardStatus: reward.status,
      phaseStatus: reward.phaseStatus,
      promotionStatus: reward.promotionStatus,
    })),
  });

  const trackingReasons = lifecycle.trackingAction.reasons.map(
    (reason) => reason.message
  );
  const hasDepositTracking =
    condition.type === "DEPOSIT" &&
    condition.trackingStats.depositParticipations > 0;
  const depositAlreadyRegisteredReason =
    "Esta condición de calificación ya tiene un depósito registrado. Edita o elimina ese depósito para registrar otro.";
  const actionReasons = hasDepositTracking
    ? [...trackingReasons, depositAlreadyRegisteredReason]
    : trackingReasons;
  const trackingTooltip = getTrackingActionTooltip(actionReasons);

  const canRegisterBet = lifecycle.betEntry.enabled;
  const canRegisterDeposit =
    lifecycle.depositEntry.enabled && !hasDepositTracking;
  const canOpenDepositModal =
    condition.type === "DEPOSIT" &&
    canRegisterDeposit &&
    Boolean(primaryReward?.id) &&
    Boolean(promotionData?.id);
  const depositConditionForModal:
    | RewardDepositQualifyConditionFormData
    | undefined =
    condition.type === "DEPOSIT"
      ? {
          id: condition.id,
          description: condition.description,
          status: condition.status,
          statusDate: condition.statusDate,
          timeframe: condition.timeframe,
          type: condition.type,
          conditions: condition.conditions,
        }
      : undefined;
  const depositContext =
    canOpenDepositModal && primaryReward && promotionData
      ? {
          promotionId: promotionData.id,
          phaseId: primaryReward.phaseId,
          rewardId: primaryReward.id,
          qualifyConditionId: condition.id,
          bookmakerAccountId: promotionData.bookmakerAccountId,
        }
      : undefined;

  return (
    <>
      <div className="flex justify-end gap-0.5">
        {showRewardAction && primaryReward ? (
          <Link href={`/rewards/${primaryReward.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Abrir recompensa"
              aria-label="Abrir recompensa"
            >
              <Rows3 className="h-4 w-4" />
            </Button>
          </Link>
        ) : null}
        <Link href={`/qualify-conditions/${condition.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir detalle"
            aria-label="Abrir detalle"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </Link>
        {condition.type === "DEPOSIT" ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={trackingTooltip || "Registrar depósito"}
            aria-label="Registrar depósito"
            disabled={!canOpenDepositModal}
            onClick={() => {
              setIsDepositModalOpen(true);
            }}
          >
            <Wallet className="h-4 w-4" />
          </Button>
        ) : canRegisterBet ? (
          <Link
            href={`/bets/new/from-qualify-condition/${condition.id}`}
            aria-label="Registrar apuesta"
          >
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Registrar apuesta"
              aria-label="Registrar apuesta"
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
          </Link>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={trackingTooltip || "Registrar apuesta"}
            aria-label="Registrar apuesta"
            disabled
          >
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {canOpenDepositModal && primaryReward ? (
        <DepositModal
          isOpen={isDepositModalOpen}
          onClose={() => {
            setIsDepositModalOpen(false);
          }}
          title="Registrar depósito para condición"
          context={depositContext}
          qualifyCondition={depositConditionForModal}
        />
      ) : null}
    </>
  );
}

function QualifyConditionMobileRow({
  row,
  promotionData,
  showRewardAction,
}: {
  row: Row<QualifyConditionEntity>;
  promotionData: PromotionActionData | undefined;
  showRewardAction: boolean;
}) {
  const condition = row.original;
  const parentSummary = getQualifyConditionParentSummary(condition);
  const conditionSummary = getQualifyConditionSummary(condition);
  const trackingSummary = getQualifyTrackingSummary(condition);
  const hasTracking = condition.trackingStats.totalParticipations > 0;

  return (
    <article
      className={cn(
        "bg-background rounded-md border p-2 text-xs",
        row.getIsExpanded() &&
          "border-sky-200 bg-sky-50/70 dark:border-sky-800/70 dark:bg-sky-950/20"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {!showRewardAction ? null : (
            <div
              className="text-muted-foreground truncate text-[11px]"
              title={parentSummary.primary}
            >
              {parentSummary.primary}
            </div>
          )}
          <div
            className="mt-0.5 truncate font-medium"
            title={conditionSummary.primary}
          >
            {conditionSummary.primary}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {hasTracking ? (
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
          ) : null}
          <QualifyConditionActions
            condition={condition}
            promotionData={promotionData}
            showRewardAction={showRewardAction}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={condition.status}
          label={getCompactStatusLabel(
            condition.status,
            getLabel(qualifyConditionStatusOptions, condition.status)
          )}
          title={getLabel(qualifyConditionStatusOptions, condition.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {getLabel(qualifyConditionTypeOptions, condition.type)}
        </span>
        <span className="text-muted-foreground text-[11px]">
          {trackingSummary.label}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Inicio</div>
          <div className="tabular-nums">
            {condition.timeframeStart
              ? formatDate(condition.timeframeStart)
              : "Sin resolver"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Fin</div>
          <div className="tabular-nums">
            {condition.timeframeEnd
              ? formatDate(condition.timeframeEnd)
              : "Sin resolver"}
          </div>
        </div>
      </div>
    </article>
  );
}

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
  const [filters, setFilters] =
    useState<QualifyConditionFilters>(defaultFilters);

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
        meta: { table: dataTableColumnMeta("actions", { minWidth: 56 }) },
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
        cell: ({ row }) => (
          <div
            className={compactTableCellClassName("date")}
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
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => (
          <div
            className={compactTableCellClassName("date")}
            title={
              row.original.timeframeEnd
                ? formatDate(row.original.timeframeEnd)
                : "Sin resolver"
            }
          >
            {row.original.timeframeEnd
              ? formatDate(row.original.timeframeEnd)
              : "Sin resolver"}
          </div>
        ),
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
        meta: { table: dataTableColumnMeta("identity", { minWidth: 112 }) },
        cell: ({ row }) => (
          <div
            className="truncate"
            title={getLabel(qualifyConditionTypeOptions, row.original.type)}
          >
            {getLabel(qualifyConditionTypeOptions, row.original.type)}
          </div>
        ),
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
        meta: { table: dataTableColumnMeta("description", { minWidth: 128 }) },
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
        meta: { table: dataTableColumnMeta("actions") },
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
    <FilterBar>
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-1 xl:col-span-2">
          <label
            htmlFor="qualifyConditionSearch"
            className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
          >
            Buscar
          </label>
          <Input
            id="qualifyConditionSearch"
            name="qualifyConditionSearch"
            placeholder="Promoción, recompensa o descripción"
            value={filters.globalFilter}
            onChange={(event) => {
              setFilters((current) => ({
                ...current,
                globalFilter: event.target.value,
              }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          />
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Estado
          </div>
          <Select
            name="qualifyConditionStatus"
            value={filters.status}
            onValueChange={(value) => {
              if (!isQualifyConditionStatusFilter(value)) {
                return;
              }

              setFilters((current) => ({ ...current, status: value }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar condiciones por estado"
            >
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              {qualifyConditionStatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Tipo
          </div>
          <Select
            name="qualifyConditionType"
            value={filters.type}
            onValueChange={(value) => {
              if (!isQualifyConditionTypeFilter(value)) {
                return;
              }

              setFilters((current) => ({ ...current, type: value }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar condiciones por tipo"
            >
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los tipos</SelectItem>
              {qualifyConditionTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Promoción
          </div>
          <Select
            name="qualifyConditionPromotion"
            value={filters.promotionId}
            onValueChange={(value) => {
              setFilters((current) => ({
                ...current,
                promotionId: value,
              }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar condiciones por promoción"
            >
              <SelectValue placeholder="Todas las promociones" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todas las promociones</SelectItem>
              {promotions.map((promotion) => (
                <SelectItem key={promotion.id} value={promotion.id}>
                  {promotion.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-start sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setFilters(defaultFilters);
            setSorting([{ id: "timeframeEnd", desc: false }]);
            setPagination({ pageIndex: 0, pageSize: pagination.pageSize });
          }}
        >
          Limpiar filtros
        </Button>
      </div>
    </FilterBar>
  ) : undefined;

  if (error && !data) {
    return (
      <EmptyState
        title="No se pudieron cargar las condiciones"
        description="Reintenta más tarde o revisa el estado de la conexión."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void refetch();
            }}
          >
            Reintentar
          </Button>
        }
        className="min-h-[180px]"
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
      showFooter={showFooter}
      emptyState={
        emptyState ?? (
          <EmptyState
            title="No hay condiciones de calificación"
            description="Las condiciones persistidas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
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
