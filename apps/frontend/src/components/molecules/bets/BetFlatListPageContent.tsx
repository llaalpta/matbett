"use client";

import type { BetListInput, BetListItem, BetStatus } from "@matbett/shared";
import { betStatusOptions, getLabel } from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import { Plus, ReceiptText, Rows3 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  FilterBar,
  FilterBarControls,
  FilterBarField,
} from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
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
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { useFlatBets } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import {
  getBetBalanceTone,
  getBetEventSummary,
  getBetPromotionSummary,
  getBetSelectionSummary,
} from "@/utils/bets";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedNumber,
  formatTime,
  formatSignedCurrencyAmount,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import { BetMetricValue } from "./BetMetricValue";
import { BetOperationActions } from "./BetOperationActions";

type BetFilters = {
  status: BetStatus | "ALL";
  bookmakerAccountId: string | "ALL";
  placedFrom: string;
  placedTo: string;
};

const defaultFilters: BetFilters = {
  status: "ALL",
  bookmakerAccountId: "ALL",
  placedFrom: "",
  placedTo: "",
};

type BetListTotalsView = {
  totalBets: number;
  totalStake: number;
  totalBalance: number;
};

const defaultBetListTotals: BetListTotalsView = {
  totalBets: 0,
  totalStake: 0,
  totalBalance: 0,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function resolveBetListTotals(value: unknown): BetListTotalsView {
  if (!isRecord(value) || !isRecord(value.totals)) {
    return defaultBetListTotals;
  }

  const { totalBets, totalStake, totalBalance } = value.totals;

  if (
    typeof totalBets !== "number" ||
    typeof totalStake !== "number" ||
    typeof totalBalance !== "number"
  ) {
    return defaultBetListTotals;
  }

  return {
    totalBets,
    totalStake,
    totalBalance,
  };
}

function isBetStatusFilter(value: string): value is BetFilters["status"] {
  return (
    value === "ALL" || betStatusOptions.some((option) => option.value === value)
  );
}

function toStartOfDay(dateValue: string) {
  return dateValue ? new Date(`${dateValue}T00:00:00`) : undefined;
}

function toEndOfDay(dateValue: string) {
  return dateValue ? new Date(`${dateValue}T23:59:59.999`) : undefined;
}

function BetMobileRow({
  row,
  bookmakerAccountLabelById,
}: {
  row: Row<BetListItem>;
  bookmakerAccountLabelById: Map<string, string>;
}) {
  const bet = row.original;
  const promotionSummary = getBetPromotionSummary(bet.promotionContext);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className="truncate font-medium"
            title={`${getBetSelectionSummary(bet)} · ${getBetEventSummary(bet)}`}
          >
            {getBetSelectionSummary(bet)} · {getBetEventSummary(bet)}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={promotionSummary.primary}
          >
            {promotionSummary.primary}
          </div>
        </div>
        <div className="shrink-0">
          <BetOperationActions batchId={bet.batchId} />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={bet.status}
          label={getCompactStatusLabel(
            bet.status,
            getLabel(betStatusOptions, bet.status)
          )}
          title={getLabel(betStatusOptions, bet.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {formatDate(bet.placedAt)} · {formatTime(bet.placedAt)}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Stake</div>
          <BetMetricValue
            value={formatCurrencyAmount(bet.stake)}
            className="min-w-0 text-left"
          />
        </div>
        <div>
          <div className="text-muted-foreground">Cuota</div>
          <BetMetricValue
            value={formatFixedNumber(bet.odds)}
            className="min-w-0 text-left"
          />
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <BetMetricValue
            value={
              bet.balance === null || bet.balance === undefined
                ? "-"
                : formatSignedCurrencyAmount(bet.balance)
            }
            className="min-w-0 text-left"
            tone={getBetBalanceTone(bet.balance)}
          />
        </div>
        <div>
          <div className="text-muted-foreground">Cuenta</div>
          <div
            className="truncate"
            title={
              bookmakerAccountLabelById.get(bet.bookmakerAccountId) ??
              bet.bookmakerAccountId
            }
          >
            {bookmakerAccountLabelById.get(bet.bookmakerAccountId) ??
              bet.bookmakerAccountId}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function BetFlatListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "placedAt", desc: true },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<BetFilters>(defaultFilters);

  const { data: bookmakerAccountsData } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const queryInput: BetListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    bookmakerAccountId:
      filters.bookmakerAccountId === "ALL"
        ? undefined
        : filters.bookmakerAccountId,
    placedFrom: toStartOfDay(filters.placedFrom),
    placedTo: toEndOfDay(filters.placedTo),
  };

  const { data, isLoading, error, isFetching, refetch } =
    useFlatBets(queryInput);
  const bookmakerAccounts = bookmakerAccountsData?.data;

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

  const bets = data?.data ?? [];
  const meta = data?.meta;
  const totals = useMemo(() => resolveBetListTotals(data), [data]);
  const hasActiveFilters =
    filters.status !== "ALL" ||
    filters.bookmakerAccountId !== "ALL" ||
    filters.placedFrom.length > 0 ||
    filters.placedTo.length > 0;

  const columns = useMemo<Array<ColumnDef<BetListItem>>>(
    () => [
      {
        accessorKey: "placedAt",
        header: "Fecha",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => (
          <div
            className={compactTableCellClassName("date", "font-medium")}
            title={formatDate(row.original.placedAt)}
          >
            {formatDate(row.original.placedAt)}
          </div>
        ),
        footer: () => (
          <div className="text-muted-foreground text-left text-[11px] font-semibold tracking-[0.04em] uppercase">
            Totales del filtro
          </div>
        ),
      },
      {
        id: "placedTime",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) => (
          <div className={compactTableCellClassName("time")}>
            {formatTime(row.original.placedAt)}
          </div>
        ),
      },
      {
        id: "selection",
        header: "Apuesta",
        meta: { table: dataTableColumnMeta("identity", { minWidth: 190 }) },
        cell: ({ row }) => (
          <div
            className="truncate font-medium"
            title={`${getBetSelectionSummary(row.original)} · ${getBetEventSummary(row.original)}`}
          >
            {getBetSelectionSummary(row.original)} ·{" "}
            {getBetEventSummary(row.original)}
          </div>
        ),
      },
      {
        id: "promotion",
        header: "Promoción",
        meta: { table: dataTableColumnMeta("description", { minWidth: 170 }) },
        cell: ({ row }) => {
          const summary = getBetPromotionSummary(row.original.promotionContext);

          return (
            <div className="truncate font-medium" title={summary.primary}>
              {summary.primary}
            </div>
          );
        },
      },
      {
        id: "account",
        header: "Casa / cuenta",
        meta: { table: dataTableColumnMeta("description", { minWidth: 160 }) },
        cell: ({ row }) => (
          <div
            className="truncate font-normal"
            title={
              bookmakerAccountLabelById.get(row.original.bookmakerAccountId) ??
              row.original.bookmakerAccountId
            }
          >
            {bookmakerAccountLabelById.get(row.original.bookmakerAccountId) ??
              row.original.bookmakerAccountId}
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
              getLabel(betStatusOptions, row.original.status)
            )}
            title={getLabel(betStatusOptions, row.original.status)}
          />
        ),
      },
      {
        accessorKey: "stake",
        header: "Stake",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue value={formatCurrencyAmount(row.original.stake)} />
        ),
        footer: () => (
          <BetMetricValue value={formatCurrencyAmount(totals.totalStake)} />
        ),
      },
      {
        accessorKey: "odds",
        header: "Cuota",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("odds") },
        cell: ({ row }) => (
          <BetMetricValue value={formatFixedNumber(row.original.odds)} />
        ),
      },
      {
        accessorKey: "balance",
        header: "Balance",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={
              row.original.balance === null ||
              row.original.balance === undefined
                ? "-"
                : formatSignedCurrencyAmount(row.original.balance)
            }
            tone={getBetBalanceTone(row.original.balance)}
          />
        ),
        footer: () => (
          <BetMetricValue
            value={formatSignedCurrencyAmount(totals.totalBalance)}
            tone={getBetBalanceTone(totals.totalBalance)}
          />
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <BetOperationActions batchId={row.original.batchId} />
        ),
      },
    ],
    [bookmakerAccountLabelById, totals]
  );

  if (error && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar las apuestas."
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
        title="Apuestas"
        description="Lista operativa de apuestas registradas para revisar ejecución real, contexto promocional, estado y balance de cierre."
        actions={
          <>
            <Link href="/bets/batches">
              <Button variant="outline">
                <Rows3 className="mr-2 h-4 w-4" />
                Ver operaciones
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
            <span>{meta?.rowCount ?? 0} apuestas</span>
            <span>
              {isFetching ? "Actualizando datos..." : "Datos sincronizados"}
            </span>
          </>
        }
      />
      <DataTable
        fitViewport
        columns={columns}
        data={bets}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        renderMobileRow={(row) => (
          <BetMobileRow
            row={row}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
          />
        )}
        mobileSummary={
          <div className="border-border/70 bg-muted/30 grid grid-cols-3 gap-2 rounded-md border px-2 py-2 text-[11px]">
            <div>
              <div className="text-muted-foreground">Apuestas</div>
              <div className="font-medium tabular-nums">{totals.totalBets}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Stake</div>
              <BetMetricValue
                value={formatCurrencyAmount(totals.totalStake)}
                className="text-left"
              />
            </div>
            <div>
              <div className="text-muted-foreground">Balance</div>
              <BetMetricValue
                value={formatSignedCurrencyAmount(totals.totalBalance)}
                tone={getBetBalanceTone(totals.totalBalance)}
                className="text-left"
              />
            </div>
          </div>
        }
        toolbar={
          <FilterBar>
            <FilterBarControls>
              <FilterBarField label="Estado">
                <Select
                  name="betStatus"
                  value={filters.status}
                  onValueChange={(value) => {
                    if (!isBetStatusFilter(value)) {
                      return;
                    }

                    setFilters((current) => ({ ...current, status: value }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    aria-label="Filtrar apuestas por estado"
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
              </FilterBarField>

              <FilterBarField label="Casa / cuenta" width="wideSelect">
                <Select
                  name="betBookmakerAccount"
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
                    size="sm"
                    aria-label="Filtrar apuestas por casa y cuenta"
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
              </FilterBarField>

              <FilterBarField
                label="Desde"
                htmlFor="betPlacedFrom"
                width="date"
              >
                <Input
                  id="betPlacedFrom"
                  name="betPlacedFrom"
                  type="date"
                  className="h-8"
                  value={filters.placedFrom}
                  onChange={(event) => {
                    setFilters((current) => ({
                      ...current,
                      placedFrom: event.target.value,
                    }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                />
              </FilterBarField>

              <FilterBarField label="Hasta" htmlFor="betPlacedTo" width="date">
                <Input
                  id="betPlacedTo"
                  name="betPlacedTo"
                  type="date"
                  className="h-8"
                  value={filters.placedTo}
                  onChange={(event) => {
                    setFilters((current) => ({
                      ...current,
                      placedTo: event.target.value,
                    }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                />
              </FilterBarField>
            </FilterBarControls>

            <div className="flex items-center justify-start sm:justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters(defaultFilters);
                  setSorting([{ id: "placedAt", desc: true }]);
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
            emptyTitle="No hay apuestas registradas"
            emptyDescription="Cuando registres operaciones, aquí podrás revisar cada apuesta por separado con su contexto promocional y balance real."
            icon={ReceiptText}
            action={
              <Link href="/bets/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar primera apuesta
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
