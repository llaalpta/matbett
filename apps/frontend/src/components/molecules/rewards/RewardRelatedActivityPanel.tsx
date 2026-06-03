"use client";

import { useMemo } from "react";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { EmbeddedTableSection } from "@/components/ui/embedded-table-section";
import { LoadingState } from "@/components/ui/loading-state";
import { RelatedEntityEmptyState } from "@/components/ui/related-entity-empty-state";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useRewardRelatedTracking } from "@/hooks/api/useRewards";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  getRewardRelatedBetContextSummary,
  getRewardRelatedDepositContextSummary,
} from "@/utils/rewards";

type RewardRelatedActivityPanelProps = {
  rewardId: string;
  relatedTrackingCounts?: {
    relatedBets: number;
    relatedDeposits: number;
    total: number;
  };
  emptyClassName?: string;
};

export function RewardRelatedActivityPanel({
  rewardId,
  relatedTrackingCounts,
  emptyClassName = "min-h-[120px]",
}: RewardRelatedActivityPanelProps) {
  const shouldFetchRelatedTracking = relatedTrackingCounts?.total !== 0;
  const relatedTrackingQuery = useRewardRelatedTracking(rewardId, {
    enabled: shouldFetchRelatedTracking,
  });
  const bookmakerAccountsQuery = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const bookmakerAccountLabelById = useMemo(
    () =>
      new Map(
        (bookmakerAccountsQuery.data?.data ?? []).map((account) => [
          account.id,
          formatBookmakerAccountLabel(account),
        ])
      ),
    [bookmakerAccountsQuery.data?.data]
  );
  const relatedBets = useMemo(
    () => relatedTrackingQuery.data?.relatedBets ?? [],
    [relatedTrackingQuery.data?.relatedBets]
  );
  const relatedDeposits = useMemo(
    () => relatedTrackingQuery.data?.relatedDeposits ?? [],
    [relatedTrackingQuery.data?.relatedDeposits]
  );
  const betContextById = useMemo(
    () =>
      new Map(
        relatedBets.map((item) => [
          item.bet.id,
          getRewardRelatedBetContextSummary(item),
        ])
      ),
    [relatedBets]
  );
  const depositContextById = useMemo(
    () =>
      new Map(
        relatedDeposits.map((item) => [
          item.deposit.id,
          getRewardRelatedDepositContextSummary(item),
        ])
      ),
    [relatedDeposits]
  );
  const isLoading =
    relatedTrackingQuery.isLoading || bookmakerAccountsQuery.isLoading;
  const hasRelatedActivity =
    relatedBets.length > 0 || relatedDeposits.length > 0;

  if (!shouldFetchRelatedTracking) {
    return (
      <RelatedEntityEmptyState
        title="Sin actividad relacionada"
        description="Las apuestas y depósitos aparecerán aquí cuando se registren desde esta recompensa o sus condiciones."
        className={emptyClassName}
      />
    );
  }

  if (isLoading) {
    return <LoadingState label="Cargando actividad relacionada..." />;
  }

  if (relatedTrackingQuery.error) {
    return (
      <RelatedEntityEmptyState
        title="No se pudo cargar la actividad relacionada"
        description="Reintenta más tarde o revisa el estado de la conexión."
        className={emptyClassName}
      />
    );
  }

  if (!hasRelatedActivity) {
    return (
      <RelatedEntityEmptyState
        title="Sin actividad relacionada"
        description="Las apuestas y depósitos aparecerán aquí cuando se registren desde esta recompensa o sus condiciones."
        className={emptyClassName}
      />
    );
  }

  return (
    <div className="space-y-3">
      {relatedBets.length > 0 ? (
        <EmbeddedTableSection title="Apuestas relacionadas">
          <BetTrackingTable
            bets={relatedBets.map((item) => item.bet)}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
            contextColumn={{
              header: "Contexto",
              render: (bet) => betContextById.get(bet.id) ?? { primary: "Uso" },
            }}
          />
        </EmbeddedTableSection>
      ) : null}

      {relatedDeposits.length > 0 ? (
        <EmbeddedTableSection title="Depósitos relacionados">
          <DepositTrackingTable
            deposits={relatedDeposits.map((item) => item.deposit)}
            contextColumn={{
              header: "Contexto",
              render: (deposit) =>
                depositContextById.get(deposit.id) ?? {
                  primary: "Condición",
                },
            }}
          />
        </EmbeddedTableSection>
      ) : null}
    </div>
  );
}
