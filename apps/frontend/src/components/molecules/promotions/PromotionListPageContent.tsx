"use client";

import type { PaginationState, SortingState } from "@tanstack/react-table";
import { FolderKanban, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable, dataTableWidthPresets } from "@/components/ui/data-table";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { usePromotions } from "@/hooks/api/usePromotions";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

import {
  buildPromotionListInput,
  defaultPromotionFilters,
  flattenPromotionRewards,
} from "./promotion-list.types";
import { usePromotionTableColumns } from "./promotion-table-columns";
import { PromotionExpandedPanel } from "./PromotionExpandedPanel";
import { PromotionFiltersToolbar } from "./PromotionFiltersToolbar";
import { PromotionMobileRow } from "./PromotionMobileRow";

export default function PromotionListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "timeframeEnd", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState(defaultPromotionFilters);

  const {
    data: bookmakerAccountsData,
    error: bookmakerAccountsError,
    refetch: refetchBookmakerAccounts,
  } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const queryInput = buildPromotionListInput({
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    filters,
  });

  const { data, isLoading, error, refetch } = usePromotions(queryInput);

  const promotions = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    filters.status !== "ALL" ||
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
  const columns = usePromotionTableColumns(bookmakerAccountLabelById);

  const blockingError =
    error && !data
      ? error
      : bookmakerAccountsError && !bookmakerAccountsData
        ? bookmakerAccountsError
        : null;

  if (blockingError) {
    return (
      <CenteredErrorState
        error={blockingError}
        fallbackMessage="No se pudieron cargar las promociones."
        onRetry={() => {
          void refetch();
          void refetchBookmakerAccounts();
        }}
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Promociones"
        title="Promociones"
        description="Listado de promociones registradas para comparar estado, recompensas, actividad, stake real, balance y yield."
        actions={
          <Link href="/promotions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar promoción
            </Button>
          </Link>
        }
        meta={<span>{meta?.rowCount ?? 0} promociones</span>}
      />

      <DataTable
        fitViewport
        widthMode="capped"
        cappedWidthPx={dataTableWidthPresets.wide}
        allowWidthToggle
        widthPreferenceKey="promotions:index"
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
          <PromotionFiltersToolbar
            filters={filters}
            pageSize={pagination.pageSize}
            accounts={bookmakerAccounts}
            setFilters={setFilters}
            setPagination={setPagination}
            resetSorting={() => {
              setSorting([{ id: "timeframeEnd", desc: false }]);
            }}
          />
        }
        emptyState={
          <OperationalEmptyState
            isFiltered={hasActiveFilters}
            emptyTitle="No hay promociones"
            emptyDescription="Las promociones registradas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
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
