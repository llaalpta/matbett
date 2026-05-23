"use client";

import type {
  BookmakerAccountEntity,
  BookmakerAccountListInput,
} from "@matbett/shared";
import type {
  ColumnDef,
  PaginationState,
  Row,
  SortingState,
} from "@tanstack/react-table";
import { Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ConfirmDialog } from "@/components/atoms/ConfirmDialog";
import { ApiErrorBanner, CenteredErrorState } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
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
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  useBookmakerAccounts,
  useDeleteBookmakerAccount,
} from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

type AccountFilters = {
  globalFilter: string;
  accountType: string | "ALL";
};

const defaultFilters: AccountFilters = {
  globalFilter: "",
  accountType: "ALL",
};

function getAccountTotalBalance(account: BookmakerAccountEntity) {
  return account.realBalance + account.bonusBalance + account.freebetBalance;
}

function getAccountStats(account: BookmakerAccountEntity) {
  return {
    promotionCount: account.stats?.promotionCount ?? 0,
    betBatchCount: account.stats?.betBatchCount ?? 0,
    betCount: account.stats?.betCount ?? 0,
    depositCount: account.stats?.depositCount ?? 0,
  };
}

function NumericCell({ value }: { value: string }) {
  return <TableMetricValue value={value} />;
}

function CountCell({ value }: { value: number }) {
  return <TableMetricValue value={value} />;
}

function AccountMobileRow({ row }: { row: Row<BookmakerAccountEntity> }) {
  const account = row.original;
  const accountLabel = formatBookmakerAccountLabel(account);
  const accountTypeLabel = getBookmakerAccountTypeLabel(account.accountType);
  const stats = getAccountStats(account);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium" title={accountLabel}>
            {accountLabel}
          </div>
          <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span>{accountTypeLabel}</span>
            <span>Actualizada {formatDate(account.updatedAt)}</span>
          </div>
        </div>
        <Link href={`/bookmaker-accounts/${account.id}/edit`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Editar cuenta"
            aria-label="Editar cuenta"
          >
            <Pencil className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Saldo real</div>
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(account.realBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Bono</div>
          <div className="tabular-nums">
            {formatCurrencyAmount(account.bonusBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Freebet</div>
          <div className="tabular-nums">
            {formatCurrencyAmount(account.freebetBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Total</div>
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(getAccountTotalBalance(account))}
          </div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-2 border-t pt-2 text-center text-[11px]">
        <div>
          <div className="font-medium tabular-nums">{stats.promotionCount}</div>
          <div className="text-muted-foreground">Promos</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.betBatchCount}</div>
          <div className="text-muted-foreground">Ops.</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.betCount}</div>
          <div className="text-muted-foreground">Apuestas</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.depositCount}</div>
          <div className="text-muted-foreground">Depósitos</div>
        </div>
      </div>
    </article>
  );
}

export default function BookmakerAccountsPage() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "bookmaker", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState<AccountFilters>(defaultFilters);
  const [pendingDeleteAccount, setPendingDeleteAccount] =
    useState<BookmakerAccountEntity | null>(null);

  const queryInput: BookmakerAccountListInput = {
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    globalFilter: filters.globalFilter.trim() || undefined,
    columnFilters:
      filters.accountType === "ALL"
        ? undefined
        : [{ id: "accountType", value: filters.accountType }],
  };

  const { data, isLoading, isError, error, refetch, isFetching } =
    useBookmakerAccounts(queryInput);
  const deleteBookmakerAccount = useDeleteBookmakerAccount();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const accounts = data?.data ?? [];
  const meta = data?.meta;

  const handleConfirmDelete = async () => {
    if (!pendingDeleteAccount) {
      return;
    }

    clearApiError();

    try {
      await deleteBookmakerAccount.mutateAsync({ id: pendingDeleteAccount.id });
      notifySuccess("Cuenta eliminada.");
      setPendingDeleteAccount(null);
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar la cuenta.");
    }
  };

  const columns = useMemo<Array<ColumnDef<BookmakerAccountEntity>>>(
    () => [
      {
        accessorKey: "bookmaker",
        header: "Casa / cuenta",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("identity", { minWidth: 190 }) },
        cell: ({ row }) => {
          const accountLabel = formatBookmakerAccountLabel(row.original);

          return (
            <div className="min-w-0">
              <div className="truncate font-medium" title={accountLabel}>
                {row.original.bookmaker}
              </div>
              <div
                className="text-muted-foreground truncate text-[11px]"
                title={row.original.accountIdentifier}
              >
                {row.original.accountIdentifier}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "accountType",
        header: "Tipo",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <Badge variant="outline">
            {getBookmakerAccountTypeLabel(row.original.accountType)}
          </Badge>
        ),
      },
      {
        accessorKey: "realBalance",
        header: "Saldo real",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell value={formatCurrencyAmount(row.original.realBalance)} />
        ),
      },
      {
        accessorKey: "bonusBalance",
        header: "Saldo bono",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(row.original.bonusBalance)}
          />
        ),
      },
      {
        accessorKey: "freebetBalance",
        header: "Saldo freebet",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(row.original.freebetBalance)}
          />
        ),
      },
      {
        id: "totalBalance",
        header: "Total",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(getAccountTotalBalance(row.original))}
          />
        ),
      },
      {
        id: "promotionCount",
        header: "Promos",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <CountCell value={getAccountStats(row.original).promotionCount} />
        ),
      },
      {
        id: "betBatchCount",
        header: "Operaciones",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count", { minWidth: 96 }) },
        cell: ({ row }) => (
          <CountCell value={getAccountStats(row.original).betBatchCount} />
        ),
      },
      {
        id: "betCount",
        header: "Apuestas",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <CountCell value={getAccountStats(row.original).betCount} />
        ),
      },
      {
        id: "depositCount",
        header: "Depósitos",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <CountCell value={getAccountStats(row.original).depositCount} />
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Actualizada",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date", { minWidth: 112 }) },
        cell: ({ row }) => (
          <div className={compactTableCellClassName("date", "text-xs")}>
            <div>{formatDate(row.original.updatedAt)}</div>
            <div className="text-muted-foreground">
              {formatTime(row.original.updatedAt)}
            </div>
          </div>
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions") },
        cell: ({ row }) => (
          <div className="flex justify-end gap-0.5">
            <Link href={`/bookmaker-accounts/${row.original.id}/edit`}>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0"
                title="Editar cuenta"
                aria-label="Editar cuenta"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive h-7 w-7 p-0"
              title="Eliminar cuenta"
              aria-label="Eliminar cuenta"
              onClick={() => setPendingDeleteAccount(row.original)}
              disabled={deleteBookmakerAccount.isPending}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [deleteBookmakerAccount.isPending]
  );

  if (isError && !data) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudieron cargar las cuentas."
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
        title="Cuentas"
        description="Resumen de saldos y actividad por casa o exchange para revisar dónde se concentran promociones, apuestas y depósitos."
        actions={
          <Link href="/bookmaker-accounts/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva cuenta
            </Button>
          </Link>
        }
        meta={
          <>
            <span>{meta?.rowCount ?? 0} cuentas</span>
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
        data={accounts}
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowCount={meta?.rowCount}
        pageCount={meta?.pageCount}
        isLoading={isLoading}
        renderMobileRow={(row) => <AccountMobileRow row={row} />}
        toolbar={
          <FilterBar>
            <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-1 xl:col-span-2">
                <label
                  htmlFor="accountSearch"
                  className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
                >
                  Buscar
                </label>
                <Input
                  id="accountSearch"
                  name="accountSearch"
                  placeholder="Casa o identificador"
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
                  Tipo
                </div>
                <Select
                  name="accountTypeFilter"
                  value={filters.accountType}
                  onValueChange={(value) => {
                    setFilters((current) => ({
                      ...current,
                      accountType: value,
                    }));
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-label="Filtrar cuentas por tipo"
                  >
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Todos los tipos</SelectItem>
                    <SelectItem value="SPORTSBOOK">Bookmaker</SelectItem>
                    <SelectItem value="EXCHANGE">Exchange</SelectItem>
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
                  setSorting([{ id: "bookmaker", desc: false }]);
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
            title="No hay cuentas registradas"
            description="Crea al menos una cuenta para poder usarla en promociones, apuestas y depósitos."
            icon={Landmark}
            action={
              <Link href="/bookmaker-accounts/new">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Registrar primera cuenta
                </Button>
              </Link>
            }
            className="min-h-[220px] border-none px-0 py-0"
          />
        }
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteAccount)}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDeleteAccount(null);
          }
        }}
        title="Eliminar cuenta"
        description={
          pendingDeleteAccount
            ? `Se eliminará la cuenta ${formatBookmakerAccountLabel(pendingDeleteAccount)}. Esta acción fallará si todavía hay registros relacionados que impiden borrarla.`
            : "Se eliminará la cuenta seleccionada."
        }
        confirmText="Eliminar cuenta"
        cancelText="Cancelar"
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </PageContent>
  );
}
