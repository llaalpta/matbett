"use client";

import type { BetBatchSummary, BetBatchListInput } from "@matbett/shared";
import {
  betLineModeOptions,
  betStatusOptions,
  getLabel,
  getScenarioNaturalLabel,
  hedgeModeOptions,
  strategyKindOptions,
  strategyTypeOptions,
  type BetStatus,
  type StrategyKind,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import { Plus, ReceiptText, Rows3 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ConfirmDialog } from "@/components/atoms/ConfirmDialog";
import { ApiErrorBanner, CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FilterBar } from "@/components/ui/filter-bar";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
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
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { useBetBatches, useDeleteBetBatch } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatDateTime,
  formatDate,
  formatFixedPercentage,
  formatSignedCurrencyAmount,
  formatTime,
} from "@/utils/formatters";

import { BetMetricValue } from "./BetMetricValue";
import { BetOperationActions } from "./BetOperationActions";

type BatchFilters = {
  status: BetStatus | "ALL";
  strategyKind: StrategyKind | "ALL";
  bookmakerAccountId: string | "ALL";
};

const defaultFilters: BatchFilters = {
  status: "ALL",
  strategyKind: "ALL",
  bookmakerAccountId: "ALL",
};

function isBetStatusFilter(value: string): value is BatchFilters["status"] {
  return (
    value === "ALL" || betStatusOptions.some((option) => option.value === value)
  );
}

function isStrategyKindFilter(
  value: string
): value is BatchFilters["strategyKind"] {
  return (
    value === "ALL" ||
    strategyKindOptions.some((option) => option.value === value)
  );
}

function getStrategySummary(batch: BetBatchSummary) {
  const scenarioLabel = batch.scenarioId
    ? getScenarioNaturalLabel(batch.scenarioId)
    : null;

  if (batch.strategy.kind === "NONE") {
    return {
      primary: getLabel(betLineModeOptions, batch.operation.lineMode),
      secondary:
        scenarioLabel?.primary ??
        getLabel(strategyKindOptions, batch.strategy.kind),
    };
  }

  return {
    primary: getLabel(betLineModeOptions, batch.operation.lineMode),
    secondary: scenarioLabel
      ? `${scenarioLabel.primary} · ${scenarioLabel.secondary}`
      : `${getLabel(strategyTypeOptions, batch.strategy.strategyType)} · ${getLabel(hedgeModeOptions, batch.strategy.mode)}`,
  };
}

function getBatchAccountSummary(
  batch: BetBatchSummary,
  accountLabelById: Map<string, string>
) {
  const labels = batch.bookmakerAccountIds
    .map((id) => accountLabelById.get(id))
    .filter((value): value is string => Boolean(value));

  if (labels.length === 0) {
    return "Sin cuentas";
  }

  if (labels.length <= 2) {
    return labels.join(" · ");
  }

  return `${labels.slice(0, 2).join(" · ")} +${labels.length - 2}`;
}

function getUniqueStatuses(statuses: readonly string[]) {
  return [...new Set(statuses)];
}

function BetBatchMobileRow({
  row,
  bookmakerAccountLabelById,
  deleteDisabled,
  onDelete,
}: {
  row: Row<BetBatchSummary>;
  bookmakerAccountLabelById: Map<string, string>;
  deleteDisabled: boolean;
  onDelete: () => void;
}) {
  const batch = row.original;
  const strategy = getStrategySummary(batch);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium" title={strategy.primary}>
            {strategy.primary}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={strategy.secondary}
          >
            {strategy.secondary}
          </div>
        </div>
        <div className="shrink-0">
          <BetOperationActions
            batchId={batch.id}
            deleteDisabled={deleteDisabled}
            onDelete={onDelete}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {getUniqueStatuses(batch.statuses).map((status) => (
          <StatusBadge
            key={`${batch.id}-${status}`}
            status={status}
            label={getLabel(betStatusOptions, status)}
          />
        ))}
        <span className="text-muted-foreground text-[11px]">
          {formatDateTime(batch.createdAt)}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Apuestas</div>
          <BetMetricValue
            value={String(batch.legsCount)}
            className="min-w-0 text-left"
          />
        </div>
        <div>
          <div className="text-muted-foreground">Beneficio</div>
          <BetMetricValue
            value={formatSignedCurrencyAmount(batch.profit)}
            className="min-w-0 text-left"
            tone={
              batch.profit > 0
                ? "positive"
                : batch.profit < 0
                  ? "negative"
                  : "neutral"
            }
          />
        </div>
        <div>
          <div className="text-muted-foreground">Riesgo</div>
          <BetMetricValue
            value={formatSignedCurrencyAmount(batch.risk)}
            className="min-w-0 text-left"
            tone={
              batch.risk < 0
                ? "negative"
                : batch.risk > 0
                  ? "positive"
                  : "neutral"
            }
          />
        </div>
        <div>
          <div className="text-muted-foreground">Cuentas</div>
          <div
            className="truncate"
            title={getBatchAccountSummary(batch, bookmakerAccountLabelById)}
          >
            {getBatchAccountSummary(batch, bookmakerAccountLabelById)}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function BetBatchListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<BatchFilters>(defaultFilters);
  const [batchPendingDelete, setBatchPendingDelete] =
    useState<BetBatchSummary | null>(null);

  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const queryInput: BetBatchListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    strategyKind:
      filters.strategyKind === "ALL" ? undefined : filters.strategyKind,
    bookmakerAccountId:
      filters.bookmakerAccountId === "ALL"
        ? undefined
        : filters.bookmakerAccountId,
  };

  const { data, isLoading, error, isFetching, refetch } =
    useBetBatches(queryInput);
  const deleteBatch = useDeleteBetBatch();
  const { data: bookmakerAccountsData } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const batches = data?.data ?? [];
  const meta = data?.meta;
  const bookmakerAccounts = bookmakerAccountsData?.data;
  const hasActiveFilters =
    filters.status !== "ALL" ||
    filters.strategyKind !== "ALL" ||
    filters.bookmakerAccountId !== "ALL";

  const bookmakerAccountLabelById = useMemo(
    () =>
      new Map(
        (bookmakerAccounts ?? []).map((account) => [
          account.id,
          formatBookmakerAccountLabel(account),
        ])
      ),
    [bookmakerAccounts]
  );

  const columns = useMemo<Array<ColumnDef<BetBatchSummary>>>(
    () => [
      {
        accessorKey: "createdAt",
        header: "Registrado",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("datetime") },
        cell: ({ row }) => (
          <div>
            <div className="font-medium tabular-nums">
              {formatDate(row.original.createdAt)}
            </div>
            <div className="text-muted-foreground mt-1 text-[11px]">
              {formatTime(row.original.createdAt)}
            </div>
          </div>
        ),
      },
      {
        id: "strategy",
        header: "Estrategia",
        meta: { table: dataTableColumnMeta("identity", { minWidth: 180 }) },
        cell: ({ row }) => {
          const strategy = getStrategySummary(row.original);

          return (
            <div>
              <div className="truncate font-medium" title={strategy.primary}>
                {strategy.primary}
              </div>
              <div
                className="text-muted-foreground mt-1 truncate text-xs"
                title={strategy.secondary}
              >
                {strategy.secondary}
              </div>
            </div>
          );
        },
      },
      {
        id: "accounts",
        header: "Cuentas",
        meta: { table: dataTableColumnMeta("description", { minWidth: 170 }) },
        cell: ({ row }) => (
          <div
            className="truncate text-sm"
            title={getBatchAccountSummary(
              row.original,
              bookmakerAccountLabelById
            )}
          >
            {getBatchAccountSummary(row.original, bookmakerAccountLabelById)}
          </div>
        ),
      },
      {
        accessorKey: "legsCount",
        header: "Apuestas",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <div className="text-right font-medium tabular-nums">
            {row.original.legsCount}
          </div>
        ),
      },
      {
        id: "statuses",
        header: "Estados",
        meta: { table: dataTableColumnMeta("status", { minWidth: 150 }) },
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {getUniqueStatuses(row.original.statuses).map((status) => (
              <StatusBadge
                key={`${row.original.id}-${status}`}
                status={status}
                label={getLabel(betStatusOptions, status)}
              />
            ))}
          </div>
        ),
      },
      {
        accessorKey: "profit",
        header: "Beneficio",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatSignedCurrencyAmount(row.original.profit)}
            tone={
              row.original.profit > 0
                ? "positive"
                : row.original.profit < 0
                  ? "negative"
                  : "neutral"
            }
          />
        ),
      },
      {
        accessorKey: "risk",
        header: "Riesgo",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatSignedCurrencyAmount(row.original.risk)}
            tone={
              row.original.risk < 0
                ? "negative"
                : row.original.risk > 0
                  ? "positive"
                  : "neutral"
            }
          />
        ),
      },
      {
        accessorKey: "yield",
        header: "Yield",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("percent") },
        cell: ({ row }) => (
          <BetMetricValue value={formatFixedPercentage(row.original.yield)} />
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 2 }) },
        cell: ({ row }) => (
          <BetOperationActions
            batchId={row.original.id}
            deleteDisabled={deleteBatch.isPending}
            onDelete={() => {
              clearApiError();
              setBatchPendingDelete(row.original);
            }}
          />
        ),
      },
    ],
    [bookmakerAccountLabelById, clearApiError, deleteBatch.isPending]
  );

  const resetToFirstPage = () => {
    setPagination((current) => ({
      ...current,
      pageIndex: 0,
    }));
  };

  const handleStatusFilterChange = (value: string) => {
    if (!isBetStatusFilter(value)) {
      return;
    }

    setFilters((current) => ({
      ...current,
      status: value,
    }));
    resetToFirstPage();
  };

  const handleStrategyKindChange = (value: string) => {
    if (!isStrategyKindFilter(value)) {
      return;
    }

    setFilters((current) => ({
      ...current,
      strategyKind: value,
    }));
    resetToFirstPage();
  };

  const handleBookmakerAccountChange = (value: string) => {
    setFilters((current) => ({
      ...current,
      bookmakerAccountId: value,
    }));
    resetToFirstPage();
  };

  const handleConfirmDelete = async () => {
    if (!batchPendingDelete) {
      return;
    }

    clearApiError();

    try {
      await deleteBatch.mutateAsync({ id: batchPendingDelete.id });
      notifySuccess("Operación eliminada.");
      setBatchPendingDelete(null);
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar la operación.");
    }
  };

  if (error && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar las operaciones."
        onRetry={() => {
          void refetch();
        }}
        backHref="/"
        backLabel="Volver al inicio"
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Operativa"
        title="Operaciones de apuestas"
        description="Vista agregada de apuestas relacionadas por una misma estrategia. Úsala para revisar la operación completa; la tabla de apuestas mantiene la vista plana de apuestas individuales."
        actions={
          <>
            <Link href="/bets">
              <Button variant="outline">
                <Rows3 className="mr-2 h-4 w-4" />
                Ver apuestas
              </Button>
            </Link>
            <Link href="/bets/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nueva operación
              </Button>
            </Link>
          </>
        }
        meta={
          <>
            <span>{meta?.rowCount ?? 0} operaciones</span>
            <span>
              {isFetching ? "Actualizando datos..." : "Datos sincronizados"}
            </span>
          </>
        }
      />

      <ApiErrorBanner
        errorMessage={apiErrorMessage}
        onDismissError={clearApiError}
      />

      <DataTable
        fitViewport
        columns={columns}
        data={batches}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        renderMobileRow={(row) => (
          <BetBatchMobileRow
            row={row}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
            deleteDisabled={deleteBatch.isPending}
            onDelete={() => {
              clearApiError();
              setBatchPendingDelete(row.original);
            }}
          />
        )}
        toolbar={
          <FilterBar>
            <div className="grid flex-1 gap-3 md:grid-cols-3 xl:grid-cols-4">
              <div className="space-y-1">
                <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
                  Estado
                </div>
                <Select
                  name="operationStatus"
                  value={filters.status}
                  onValueChange={handleStatusFilterChange}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar por estado"
                  >
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los estados</SelectItem>
                    {betStatusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
                  Cobertura
                </div>
                <Select
                  name="operationStrategyKind"
                  value={filters.strategyKind}
                  onValueChange={handleStrategyKindChange}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar por cobertura"
                  >
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los tipos</SelectItem>
                    {strategyKindOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1 md:col-span-2 xl:col-span-1">
                <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
                  Cuenta
                </div>
                <Select
                  name="operationBookmakerAccount"
                  value={filters.bookmakerAccountId}
                  onValueChange={handleBookmakerAccountChange}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar por cuenta"
                  >
                    <SelectValue placeholder="Todas las cuentas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todas las cuentas</SelectItem>
                    {(bookmakerAccounts ?? []).map((account) => (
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
                  setSorting([{ id: "createdAt", desc: true }]);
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
          <OperationalEmptyState
            isFiltered={hasActiveFilters}
            emptyTitle="No hay operaciones registradas"
            emptyDescription="Empieza registrando una operación y usa después esta vista para revisar el conjunto completo de apuestas y resultados."
            icon={ReceiptText}
            action={
              <Link href="/bets/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar primera operación
                </Button>
              </Link>
            }
            className="min-h-[220px] border-none px-0 py-0"
          />
        }
      />

      <ConfirmDialog
        open={Boolean(batchPendingDelete)}
        onOpenChange={(open) => {
          if (!open) {
            setBatchPendingDelete(null);
          }
        }}
        title="Eliminar operación"
        description="Se eliminará la operación completa con sus apuestas y participaciones. Esta acción no se puede deshacer."
        confirmText="Eliminar operación"
        cancelText="Cancelar"
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </PageContent>
  );
}
