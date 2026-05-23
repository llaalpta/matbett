"use client";

import type {
  PromotionEntity,
  PromotionListInput,
  PromotionStatus,
  RewardEntity,
} from "@matbett/shared";
import {
  getLabel,
  promotionStatusOptions,
  rewardStatusOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  FolderKanban,
  Plus,
} from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { usePromotions } from "@/hooks/api/usePromotions";
import { cn } from "@/lib/utils";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedPercentage,
  formatPhaseContextLabel,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

type PromotionFilters = {
  status: PromotionStatus | "ALL";
  bookmakerAccountId: string | "ALL";
  globalFilter: string;
};

type PromotionRewardRow = {
  phaseId: string;
  phaseName: string;
  phaseIndex: number;
  reward: RewardEntity;
};

const defaultFilters: PromotionFilters = {
  status: "ALL",
  bookmakerAccountId: "ALL",
  globalFilter: "",
};

function isPromotionStatusFilter(
  value: string
): value is PromotionFilters["status"] {
  return (
    value === "ALL" ||
    promotionStatusOptions.some((option) => option.value === value)
  );
}

function getPromotionRewardCount(promotion: PromotionEntity) {
  return promotion.phases.reduce((sum, phase) => sum + phase.rewards.length, 0);
}

function flattenPromotionRewards(
  promotion: PromotionEntity
): PromotionRewardRow[] {
  return promotion.phases.flatMap((phase, phaseIndex) =>
    phase.rewards.map((reward) => ({
      phaseId: phase.id,
      phaseName: phase.name,
      phaseIndex,
      reward,
    }))
  );
}

function getPromotionPhaseSummary(
  promotionName: string,
  phaseName: string,
  phaseIndex: number
) {
  return {
    primary:
      formatPhaseContextLabel({
        phaseName,
        phaseIndex,
        promotionName,
      }) ?? `F${phaseIndex + 1}`,
    secondary: undefined,
  };
}

function getPromotionRewardQualifySummary(reward: RewardEntity) {
  if (reward.qualifyConditions.length === 0) {
    return {
      primary: "Sin condiciones",
      secondary: "No requiere calificación",
    };
  }

  const fulfilledCount = reward.qualifyConditions.filter(
    (condition) => condition.status === "FULFILLED"
  ).length;

  return {
    primary: `${fulfilledCount}/${reward.qualifyConditions.length}`,
    secondary: undefined,
  };
}

function getPromotionRewardUsageFollowUp(reward: RewardEntity) {
  if (!reward.usageTracking) {
    return {
      primary: "Sin uso",
      secondary: undefined,
    };
  }

  switch (reward.usageTracking.type) {
    case "FREEBET":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalUsed)} usado · ${formatCurrencyAmount(reward.usageTracking.remainingBalance)} restante`,
        secondary: undefined,
      };
    case "BET_BONUS_ROLLOVER":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.rolloverProgress)} rollover · ${formatCurrencyAmount(reward.usageTracking.remainingRollover)} restante`,
        secondary: undefined,
      };
    case "BET_BONUS_NO_ROLLOVER":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalUsed)} usado`,
        secondary: undefined,
      };
    case "CASHBACK_FREEBET":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalCashback)} cashback`,
        secondary: undefined,
      };
    case "ENHANCED_ODDS":
      return {
        primary: reward.usageTracking.oddsUsed ? "Cuota usada" : "Sin uso",
        secondary: undefined,
      };
    case "CASINO_SPINS":
      return {
        primary: `${reward.usageTracking.spinsUsed} usados · ${reward.usageTracking.remainingSpins} restantes`,
        secondary: undefined,
      };
    default:
      return {
        primary: `Balance ${formatCurrencyAmount(reward.totalBalance)}`,
        secondary: undefined,
      };
  }
}

function PromotionExpandedPanel({ promotion }: { promotion: PromotionEntity }) {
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
        <Table className="min-w-full text-xs">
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

              return (
                <TableRow
                  key={`${phaseId}-${reward.id}`}
                  className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
                >
                  <TableCell className={cellClassName}>
                    <div
                      className="max-w-[190px] min-w-[150px] truncate font-medium"
                      title={getLabel(rewardTypeOptions, reward.type)}
                    >
                      {getLabel(rewardTypeOptions, reward.type)}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="max-w-[140px] min-w-[90px] truncate font-medium"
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
                      title={getLabel(rewardStatusOptions, reward.status)}
                    />
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="max-w-[110px] min-w-[92px] truncate font-medium"
                      title={qualify.primary}
                    >
                      {qualify.primary}
                    </div>
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div
                      className="max-w-[230px] min-w-[168px] truncate font-medium"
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

function PromotionMobileRow({
  row,
  bookmakerAccountLabelById,
}: {
  row: Row<PromotionEntity>;
  bookmakerAccountLabelById: Map<string, string>;
}) {
  const promotion = row.original;
  const rewardsCount = getPromotionRewardCount(promotion);
  const accountLabel =
    bookmakerAccountLabelById.get(promotion.bookmakerAccountId ?? "") ??
    `${promotion.bookmaker}${promotion.bookmakerAccountIdentifier ? ` · ${promotion.bookmakerAccountIdentifier}` : ""}`;

  return (
    <article
      className={cn(
        "border-border/70 bg-background rounded-md border p-2 text-xs",
        row.getIsExpanded() &&
          "border-sky-200 bg-sky-50/70 dark:border-sky-800/70 dark:bg-sky-950/20"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium" title={promotion.name}>
            {promotion.name}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={accountLabel}
          >
            {accountLabel}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {rewardsCount > 0 ? (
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
          ) : null}
          <Link href={`/promotions/${promotion.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Abrir promoción"
              aria-label="Abrir promoción"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={promotion.status}
          label={getCompactStatusLabel(
            promotion.status,
            getLabel(promotionStatusOptions, promotion.status)
          )}
          title={getLabel(promotionStatusOptions, promotion.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {rewardsCount} recompensa{rewardsCount === 1 ? "" : "s"}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Inicio</div>
          <div className="tabular-nums">
            {promotion.timeframeStart
              ? formatDate(promotion.timeframeStart)
              : "Sin resolver"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Fin</div>
          <div className="tabular-nums">
            {promotion.timeframeEnd
              ? formatDate(promotion.timeframeEnd)
              : "Sin fecha de fin"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <TableMetricValue
            value={formatCurrencyAmount(promotion.totalBalance)}
            className="min-w-0 text-left"
            tone={
              promotion.totalBalance > 0
                ? "positive"
                : promotion.totalBalance < 0
                  ? "negative"
                  : "neutral"
            }
          />
        </div>
        <div>
          <div className="text-muted-foreground">Actividad</div>
          <div>
            {promotion.totalLegs ?? 0} apuestas · {promotion.totalDeposits ?? 0}{" "}
            depósitos
          </div>
        </div>
      </div>
    </article>
  );
}

export default function PromotionListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "timeframeEnd", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<PromotionFilters>(defaultFilters);

  const { data: bookmakerAccountsData } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const queryInput: PromotionListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    bookmakerAccountId:
      filters.bookmakerAccountId === "ALL"
        ? undefined
        : filters.bookmakerAccountId,
    globalFilter: filters.globalFilter.trim() || undefined,
  };

  const { data, isLoading, error, isFetching, refetch } =
    usePromotions(queryInput);

  const promotions = data?.data ?? [];
  const meta = data?.meta;
  const bookmakerAccounts = useMemo(
    () => bookmakerAccountsData?.data ?? [],
    [bookmakerAccountsData]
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

  const columns = useMemo<Array<ColumnDef<PromotionEntity>>>(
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
        cell: ({ row }) => (
          <div
            className="truncate font-normal"
            title={
              bookmakerAccountLabelById.get(
                row.original.bookmakerAccountId ?? ""
              ) ??
              `${row.original.bookmaker}${row.original.bookmakerAccountIdentifier ? ` · ${row.original.bookmakerAccountIdentifier}` : ""}`
            }
          >
            {bookmakerAccountLabelById.get(
              row.original.bookmakerAccountId ?? ""
            ) ??
              `${row.original.bookmaker}${row.original.bookmakerAccountIdentifier ? ` · ${row.original.bookmakerAccountIdentifier}` : ""}`}
          </div>
        ),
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
        cell: ({ row }) => (
          <div className="flex justify-end gap-0.5">
            <Link href={`/promotions/${row.original.id}`}>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0"
                title="Abrir promoción"
                aria-label="Abrir promoción"
              >
                <Eye className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ),
      },
    ],
    [bookmakerAccountLabelById]
  );

  if (error && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar las promociones."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Promociones"
        title="Promociones"
        description="Vista operativa de promociones persistidas para comparar estado, recompensas, actividad, stake real, balance y yield antes de entrar en detalle."
        actions={
          <Link href="/promotions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar promoción
            </Button>
          </Link>
        }
        meta={
          <>
            <span>{meta?.rowCount ?? 0} promociones</span>
            <span>
              {isFetching ? "Actualizando datos..." : "Datos sincronizados"}
            </span>
          </>
        }
      />

      <DataTable
        fitViewport
        columns={columns}
        data={promotions}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        getRowId={(promotion) => promotion.id}
        getRowCanExpand={(row) =>
          flattenPromotionRewards(row.original).length > 0
        }
        renderExpandedRow={(row) => (
          <PromotionExpandedPanel promotion={row.original} />
        )}
        renderMobileRow={(row) => (
          <PromotionMobileRow
            row={row}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
          />
        )}
        toolbar={
          <FilterBar>
            <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="space-y-1 xl:col-span-2">
                <label
                  htmlFor="promotionSearch"
                  className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
                >
                  Buscar
                </label>
                <Input
                  id="promotionSearch"
                  name="promotionSearch"
                  placeholder="Nombre o descripción"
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
                  name="promotionStatus"
                  value={filters.status}
                  onValueChange={(value) => {
                    if (!isPromotionStatusFilter(value)) {
                      return;
                    }
                    setFilters((current) => ({ ...current, status: value }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar promociones por estado"
                  >
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los estados</SelectItem>
                    {promotionStatusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1 xl:col-span-2">
                <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
                  Casa / cuenta
                </div>
                <Select
                  name="promotionBookmakerAccount"
                  value={filters.bookmakerAccountId}
                  onValueChange={(value) => {
                    setFilters((current) => ({
                      ...current,
                      bookmakerAccountId: value,
                    }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar promociones por casa y cuenta"
                  >
                    <SelectValue placeholder="Todas las cuentas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas las cuentas</SelectItem>
                    {bookmakerAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {formatBookmakerAccountLabel(account)}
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
            title="No hay promociones"
            description="Las promociones persistidas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
            icon={FolderKanban}
            action={
              <Link href="/promotions/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar promoción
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
