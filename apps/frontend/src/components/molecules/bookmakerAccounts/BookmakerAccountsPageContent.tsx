"use client";

import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Landmark, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable, dataTableWidthPresets } from "@/components/ui/data-table";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";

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
  const queryInput = buildAccountListInput({
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    filters,
  });

  const { data, isLoading, isError, error, refetch } =
    useBookmakerAccounts(queryInput);
  const accounts = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    filters.accountType !== "ALL" || filters.globalFilter.trim().length > 0;

  const columns = useAccountTableColumns();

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
        meta={<span>{meta?.rowCount ?? 0} cuentas</span>}
      />

      <DataTable
        fitViewport
        widthMode="capped"
        cappedWidthPx={dataTableWidthPresets.extraWide}
        allowWidthToggle
        widthPreferenceKey="bookmaker-accounts:index"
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
    </PageContent>
  );
}
