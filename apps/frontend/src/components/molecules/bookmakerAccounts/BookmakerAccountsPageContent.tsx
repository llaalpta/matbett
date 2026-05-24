"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Landmark, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ConfirmDialog } from "@/components/atoms/ConfirmDialog";
import { ApiErrorBanner, CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useBookmakerAccounts,
  useDeleteBookmakerAccount,
} from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

import {
  buildAccountListInput,
  defaultAccountFilters,
} from "./account-list.types";
import { useAccountTableColumns } from "./account-table-columns";
import { AccountFiltersToolbar } from "./AccountFiltersToolbar";
import { AccountMobileRow } from "./AccountMobileRow";

export function BookmakerAccountsPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "bookmaker", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState(defaultAccountFilters);
  const [pendingDeleteAccount, setPendingDeleteAccount] =
    useState<BookmakerAccountEntity | null>(null);

  const queryInput = buildAccountListInput({
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    filters,
  });

  const { data, isLoading, isError, error, refetch, isFetching } =
    useBookmakerAccounts(queryInput);
  const deleteBookmakerAccount = useDeleteBookmakerAccount();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const accounts = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    filters.accountType !== "ALL" || filters.globalFilter.trim().length > 0;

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

  const columns = useAccountTableColumns({
    onDelete: setPendingDeleteAccount,
    isDeleting: deleteBookmakerAccount.isPending,
  });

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
        renderMobileRow={(row) => (
          <AccountMobileRow
            row={row}
            onDelete={setPendingDeleteAccount}
            isDeleting={deleteBookmakerAccount.isPending}
          />
        )}
        toolbar={
          <AccountFiltersToolbar
            filters={filters}
            pageSize={pagination.pageSize}
            setFilters={setFilters}
            setPagination={setPagination}
            resetSorting={() => {
              setSorting([{ id: "bookmaker", desc: false }]);
            }}
          />
        }
        emptyState={
          <OperationalEmptyState
            isFiltered={hasActiveFilters}
            emptyTitle="No hay cuentas registradas"
            emptyDescription="Crea al menos una cuenta para poder usarla en promociones, apuestas y depósitos."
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
