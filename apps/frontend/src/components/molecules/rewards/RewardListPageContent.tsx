"use client";

import type {
  RewardEntity,
  RewardListInput,
  RewardStatus,
  RewardType,
} from "@matbett/shared";
import {
  getRewardNextQualifyDeadline,
  getLabel,
  resolveTimeframeWindow,
  rewardStatusOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import { ArrowRightLeft, Eye, FolderKanban, Gift, Rows3 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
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
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { usePromotions } from "@/hooks/api/usePromotions";
import { useRewards } from "@/hooks/api/useRewards";
import { useRewardAccessLogic } from "@/hooks/domain/rewards/useRewardAccessLogic";
import type { PromotionServerModel } from "@/types/hooks";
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

type RewardFilters = {
  status: RewardStatus | "ALL";
  type: RewardType | "ALL";
  promotionId: string | "ALL";
  globalFilter: string;
};

type PromotionSummary = {
  id: string;
  name: string;
  status: NonNullable<PromotionServerModel>["status"];
  promotion: PromotionServerModel;
};

const defaultFilters: RewardFilters = {
  status: "ALL",
  type: "ALL",
  promotionId: "ALL",
  globalFilter: "",
};

function isRewardStatusFilter(value: string): value is RewardFilters["status"] {
  return (
    value === "ALL" ||
    rewardStatusOptions.some((option) => option.value === value)
  );
}

function isRewardTypeFilter(value: string): value is RewardFilters["type"] {
  return (
    value === "ALL" ||
    rewardTypeOptions.some((option) => option.value === value)
  );
}

function getRewardPhaseSummary(
  reward: RewardEntity,
  promotionDataById: Map<string, PromotionSummary>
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

function RewardActions({
  reward,
  promotion,
}: {
  reward: RewardEntity;
  promotion: PromotionSummary | undefined;
}) {
  const rewardAccess = useRewardAccessLogic({
    isPersisted: true,
    rewardType: reward.type,
    rewardStatus: reward.status,
    claimMethod: reward.claimMethod,
    qualifyConditionStatuses: reward.qualifyConditions.map(
      (condition) => condition.status
    ),
    promotion: promotion?.promotion ?? null,
    phaseId: reward.phaseId,
    usageTimeframe: reward.usageConditions.timeframe,
  });

  return (
    <div className="flex justify-end gap-0.5">
      {promotion ? (
        <Link href={`/promotions/${promotion.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir promoción"
            aria-label="Abrir promoción"
          >
            <Rows3 className="h-4 w-4" />
          </Button>
        </Link>
      ) : null}
      {rewardAccess.supportsBetUsage ? (
        <Link
          href={
            rewardAccess.canLaunchBetEntry
              ? `/bets/new/from-reward/${reward.id}`
              : "#"
          }
          aria-disabled={!rewardAccess.canLaunchBetEntry}
          onClick={(event) => {
            if (!rewardAccess.canLaunchBetEntry) {
              event.preventDefault();
            }
          }}
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={
              rewardAccess.betEntryDisabledReason || "Registrar uso en apuesta"
            }
            aria-label="Registrar uso en apuesta"
            disabled={!rewardAccess.canLaunchBetEntry}
          >
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
        </Link>
      ) : null}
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
    </div>
  );
}

function RewardMobileRow({
  row,
  promotionDataById,
}: {
  row: Row<RewardEntity>;
  promotionDataById: Map<string, PromotionSummary>;
}) {
  const reward = row.original;
  const promotion = promotionDataById.get(reward.promotionId ?? "");
  const phaseSummary = getRewardPhaseSummary(reward, promotionDataById);
  const promotionSummary = getRewardPromotionSummary(reward, phaseSummary);
  const identitySummary = getRewardIdentitySummary(reward);
  const qualifySummary = getRewardQualifySummary(reward);
  const usageSummary = getRewardUsageSummary(reward);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className="truncate font-medium"
            title={promotionSummary.primary}
          >
            {promotionSummary.primary}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={identitySummary.primary}
          >
            {identitySummary.primary}
          </div>
        </div>
        <RewardActions reward={reward} promotion={promotion} />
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
          {formatCurrencyAmount(reward.value ?? 0)}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Condiciones</div>
          <div className="truncate" title={qualifySummary.primary}>
            {qualifySummary.primary}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Uso</div>
          <div className="truncate" title={usageSummary.primary}>
            {usageSummary.primary}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(reward.totalBalance)}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function RewardListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "nextQualifyDeadline", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<RewardFilters>(defaultFilters);

  const promotionsQuery = usePromotions({
    pageIndex: 0,
    pageSize: 100,
  });
  const promotions = useMemo(
    () => promotionsQuery.data?.data ?? [],
    [promotionsQuery.data]
  );

  const queryInput: RewardListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    type: filters.type === "ALL" ? undefined : filters.type,
    promotionId:
      filters.promotionId === "ALL" ? undefined : filters.promotionId,
    globalFilter: filters.globalFilter.trim() || undefined,
  };

  const { data, isLoading, error, isFetching, refetch } =
    useRewards(queryInput);

  const rewards = data?.data ?? [];
  const meta = data?.meta;

  const promotionDataById = useMemo(
    () =>
      new Map(
        promotions.map((promotion) => [
          promotion.id,
          {
            id: promotion.id,
            name: promotion.name,
            status: promotion.status,
            promotion,
          } satisfies PromotionSummary,
        ])
      ),
    [promotions]
  );

  const columns = useMemo<Array<ColumnDef<RewardEntity>>>(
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

  if (error && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar las recompensas."
        onRetry={() => {
          void refetch();
        }}
        backHref="/promotions"
        backLabel="Volver a promociones"
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Promociones"
        title="Recompensas"
        description="Vista operativa de recompensas persistidas para revisar su ciclo, calificación, uso y balance antes de entrar en detalle."
        actions={
          <Link href="/promotions">
            <Button variant="outline">
              <FolderKanban className="mr-2 h-4 w-4" />
              Ir a promociones
            </Button>
          </Link>
        }
        meta={
          <>
            <span>{meta?.rowCount ?? 0} recompensas</span>
            <span>
              {isFetching ? "Actualizando datos..." : "Datos sincronizados"}
            </span>
          </>
        }
      />

      <DataTable
        fitViewport
        columns={columns}
        data={rewards}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        getRowId={(reward) => reward.id}
        renderMobileRow={(row) => (
          <RewardMobileRow row={row} promotionDataById={promotionDataById} />
        )}
        toolbar={
          <FilterBar>
            <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="space-y-1 xl:col-span-2">
                <label
                  htmlFor="rewardSearch"
                  className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
                >
                  Buscar
                </label>
                <Input
                  id="rewardSearch"
                  name="rewardSearch"
                  placeholder="Promoción, tipo o restricciones"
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
                  name="rewardStatus"
                  value={filters.status}
                  onValueChange={(value) => {
                    if (!isRewardStatusFilter(value)) {
                      return;
                    }
                    setFilters((current) => ({ ...current, status: value }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar recompensas por estado"
                  >
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los estados</SelectItem>
                    {rewardStatusOptions.map((option) => (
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
                  name="rewardType"
                  value={filters.type}
                  onValueChange={(value) => {
                    if (!isRewardTypeFilter(value)) {
                      return;
                    }
                    setFilters((current) => ({ ...current, type: value }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar recompensas por tipo"
                  >
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los tipos</SelectItem>
                    {rewardTypeOptions.map((option) => (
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
                  name="rewardPromotion"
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
                    aria-label="Filtrar recompensas por promoción"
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
                  setSorting([{ id: "nextQualifyDeadline", desc: false }]);
                  setPagination({
                    pageIndex: 0,
                    pageSize: pagination.pageSize,
                  });
                }}
              >
                Limpiar filtros
              </Button>
            </div>
          </FilterBar>
        }
        emptyState={
          <EmptyState
            title="No hay recompensas"
            description="Las recompensas persistidas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
            icon={Gift}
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
        }
      />
    </PageContent>
  );
}
