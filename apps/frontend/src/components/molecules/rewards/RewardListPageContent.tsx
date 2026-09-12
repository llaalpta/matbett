"use client";

import type { PaginationState, SortingState } from "@tanstack/react-table";
import { FolderKanban, Gift } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { DataTable, dataTableWidthPresets } from "@/components/ui/data-table";
import { OperationalEmptyState } from "@/components/ui/operational-empty-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { usePromotions } from "@/hooks/api/usePromotions";
import { useRewards } from "@/hooks/api/useRewards";

import {
  buildRewardListInput,
  defaultRewardFilters,
  type RewardPromotionSummary,
} from "./reward-list.types";
import { useRewardTableColumns } from "./reward-table-columns";
import { RewardFiltersToolbar } from "./RewardFiltersToolbar";
import { RewardMobileRow } from "./RewardMobileRow";
import { RewardRelatedActivityPanel } from "./RewardRelatedActivityPanel";

export default function RewardListPageContent() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "nextQualifyDeadline", desc: false },
  ]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [filters, setFilters] = useState(defaultRewardFilters);

  const promotionsQuery = usePromotions({
    pageIndex: 0,
    pageSize: 100,
  });
  const promotions = useMemo(
    () => promotionsQuery.data?.data ?? [],
    [promotionsQuery.data]
  );

  const queryInput = buildRewardListInput({
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
    sorting,
    filters,
  });

  const { data, isLoading, error, refetch } = useRewards(queryInput);

  const rewards = data?.data ?? [];
  const meta = data?.meta;
  const hasActiveFilters =
    filters.status !== "ALL" ||
    filters.type !== "ALL" ||
    filters.promotionId !== "ALL" ||
    filters.globalFilter.trim().length > 0;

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
          } satisfies RewardPromotionSummary,
        ])
      ),
    [promotions]
  );
  const columns = useRewardTableColumns(promotionDataById);

  const blockingError =
    error && !data
      ? error
      : promotionsQuery.error && !promotionsQuery.data
        ? promotionsQuery.error
        : null;

  if (blockingError) {
    return (
      <CenteredErrorState
        error={blockingError}
        fallbackMessage="No se pudieron cargar las recompensas."
        onRetry={() => {
          void refetch();
          void promotionsQuery.refetch();
        }}
      />
    );
  }

  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Promociones"
        title="Recompensas"
        description="Listado de recompensas registradas para revisar ciclo, calificación, uso y balance."
        actions={
          <Link href="/promotions">
            <Button variant="outline">
              <FolderKanban className="mr-2 h-4 w-4" />
              Ir a promociones
            </Button>
          </Link>
        }
        meta={<span>{meta?.rowCount ?? 0} recompensas</span>}
      />

      <DataTable
        fitViewport
        widthMode="capped"
        cappedWidthPx={dataTableWidthPresets.standard}
        allowWidthToggle
        widthPreferenceKey="rewards:index"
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
        getRowCanExpand={(row) =>
          (row.original.relatedTrackingCounts?.total ?? 0) > 0
        }
        renderExpandedRow={(row) => (
          <RewardRelatedActivityPanel
            rewardId={row.original.id}
            relatedTrackingCounts={row.original.relatedTrackingCounts}
          />
        )}
        renderMobileRow={(row) => (
          <RewardMobileRow row={row} promotionDataById={promotionDataById} />
        )}
        toolbar={
          <RewardFiltersToolbar
            filters={filters}
            promotions={promotions}
            pagination={pagination}
            setFilters={setFilters}
            setPagination={setPagination}
            setSorting={setSorting}
          />
        }
        emptyState={
          <OperationalEmptyState
            isFiltered={hasActiveFilters}
            emptyTitle="No hay recompensas"
            emptyDescription="Las recompensas registradas aparecerán aquí para revisión operativa y acceso rápido a su detalle."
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
