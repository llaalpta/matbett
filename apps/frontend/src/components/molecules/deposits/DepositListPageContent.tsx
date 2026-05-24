"use client";

import type { DepositEntity, DepositListInput } from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import { Eye, FolderKanban, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FilterBar } from "@/components/ui/filter-bar";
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
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useDepositsList } from "@/hooks/api/useDeposits";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import { getDepositPromotionSummary } from "@/utils/deposits";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

type DepositFilters = {
  bookmakerAccountId: string | "ALL";
  globalFilter: string;
};

const defaultFilters: DepositFilters = {
  bookmakerAccountId: "ALL",
  globalFilter: "",
};

function DepositContextCell({ deposit }: { deposit: DepositEntity }) {
  const summary = getDepositPromotionSummary(deposit);

  return (
    <div className="truncate font-medium" title={summary.primary}>
      {summary.primary}
    </div>
  );
}

function DepositMobileRow({
  row,
  bookmakerAccountLabelById,
}: {
  row: Row<DepositEntity>;
  bookmakerAccountLabelById: Map<string, string>;
}) {
  const deposit = row.original;
  const promotionSummary = getDepositPromotionSummary(deposit);
  const accountLabel =
    bookmakerAccountLabelById.get(deposit.bookmakerAccountId ?? "") ??
    `${deposit.bookmaker}${deposit.bookmakerAccountIdentifier ? ` · ${deposit.bookmakerAccountIdentifier}` : ""}`;

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(deposit.amount)}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={promotionSummary.primary}
          >
            {promotionSummary.primary}
          </div>
        </div>
        <Link href={`/deposits/${deposit.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir depósito"
            aria-label="Abrir depósito"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Fecha</div>
          <div className="tabular-nums">
            {formatDate(deposit.date)} · {formatTime(deposit.date)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Código</div>
          <div className="truncate" title={deposit.code ?? "Sin código"}>
            {deposit.code ?? "Sin código"}
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-muted-foreground">Cuenta</div>
          <div className="truncate" title={accountLabel}>
            {accountLabel}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DepositListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "date", desc: true },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<DepositFilters>(defaultFilters);

  const { data: bookmakerAccountsData } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const queryInput: DepositListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    bookmakerAccountId:
      filters.bookmakerAccountId === "ALL"
        ? undefined
        : filters.bookmakerAccountId,
    globalFilter: filters.globalFilter.trim() || undefined,
  };

  const { data, isLoading, isError, error, isFetching, refetch } =
    useDepositsList(queryInput);
  const deposits = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    filters.bookmakerAccountId !== "ALL" ||
    filters.globalFilter.trim().length > 0;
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

  const columns = useMemo<Array<ColumnDef<DepositEntity>>>(
    () => [
      {
        accessorKey: "date",
        header: "Fecha",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => (
          <div className={compactTableCellClassName("date", "font-medium")}>
            {formatDate(row.original.date)}
          </div>
        ),
      },
      {
        id: "depositTime",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) => (
          <div className={compactTableCellClassName("time")}>
            {formatTime(row.original.date)}
          </div>
        ),
      },
      {
        accessorKey: "code",
        header: "Código",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("identity", { minWidth: 140 }) },
        cell: ({ row }) => (
          <div className="truncate font-mono text-xs">
            {row.original.code ?? "Sin código"}
          </div>
        ),
      },
      {
        id: "promotion",
        header: "Promoción",
        meta: { table: dataTableColumnMeta("description", { minWidth: 200 }) },
        cell: ({ row }) => <DepositContextCell deposit={row.original} />,
      },
      {
        accessorKey: "amount",
        header: "Importe",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue value={formatCurrencyAmount(row.original.amount)} />
        ),
      },
      {
        id: "account",
        header: "Casa / cuenta",
        meta: { table: dataTableColumnMeta("description", { minWidth: 180 }) },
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
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <div className="flex justify-end gap-0.5">
            <Link href={`/deposits/${row.original.id}`}>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0"
                title="Abrir depósito"
                aria-label="Abrir depósito"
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

  if (isError && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar los depósitos."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Operativa"
        title="Depósitos"
        description="Listado de depósitos registrados para revisar importe, contexto promocional y cuenta."
        actions={
          <Link href="/deposits/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo depósito
            </Button>
          </Link>
        }
        meta={
          <>
            <span>{meta?.rowCount ?? 0} depósitos</span>
            <span>
              {isFetching ? "Actualizando datos..." : "Datos sincronizados"}
            </span>
          </>
        }
      />

      <DataTable
        fitViewport
        columns={columns}
        data={deposits}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        renderMobileRow={(row) => (
          <DepositMobileRow
            row={row}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
          />
        )}
        toolbar={
          <FilterBar>
            <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-1 xl:col-span-2">
                <label
                  htmlFor="depositSearch"
                  className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
                >
                  Buscar
                </label>
                <Input
                  id="depositSearch"
                  name="depositSearch"
                  placeholder="Código, promoción o cuenta"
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

              <div className="space-y-1 xl:col-span-2">
                <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
                  Casa / cuenta
                </div>
                <Select
                  name="depositBookmakerAccount"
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
                    aria-label="Filtrar depósitos por casa y cuenta"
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
                  setSorting([{ id: "date", desc: true }]);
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
            emptyTitle="No hay depósitos"
            emptyDescription="Los depósitos registrados aparecerán aquí para revisión operativa y acceso rápido a su detalle."
            icon={FolderKanban}
            action={
              <Link href="/deposits/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar primer depósito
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
