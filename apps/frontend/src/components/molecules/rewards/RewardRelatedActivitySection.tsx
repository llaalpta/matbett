"use client";

import Link from "next/link";
import { useMemo } from "react";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { operationalTextClassNames } from "@/components/ui/typography";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useRewardRelatedTracking } from "@/hooks/api/useRewards";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  getRewardRelatedBetContextSummary,
  getRewardRelatedDepositContextSummary,
} from "@/utils/rewards";

type RewardRelatedActivitySectionProps = {
  rewardId: string;
  canLaunchBetEntry: boolean;
  betEntryHref?: string;
  betEntryDisabledReason?: string;
};

export function RewardRelatedActivitySection({
  rewardId,
  canLaunchBetEntry,
  betEntryHref,
  betEntryDisabledReason,
}: RewardRelatedActivitySectionProps) {
  const relatedTrackingQuery = useRewardRelatedTracking(rewardId);
  const bookmakerAccountsQuery = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const bookmakerAccountLabelById = new Map(
    (bookmakerAccountsQuery.data?.data ?? []).map((account) => [
      account.id,
      formatBookmakerAccountLabel(account),
    ])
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
  const canUseReward = canLaunchBetEntry && Boolean(betEntryHref);
  const isLoading =
    relatedTrackingQuery.isLoading || bookmakerAccountsQuery.isLoading;
  const hasRelatedActivity =
    relatedBets.length > 0 || relatedDeposits.length > 0;

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className={operationalTextClassNames.sectionTitle}>
            Actividad relacionada
          </h2>
          <p className={operationalTextClassNames.sectionDescription}>
            Apuestas y depósitos vinculados a esta recompensa, tanto por uso
            como por condiciones de calificación.
          </p>
        </div>

        {canUseReward && betEntryHref ? (
          <Link href={betEntryHref}>
            <Button type="button" size="sm">
              Usar recompensa
            </Button>
          </Link>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled
            title={betEntryDisabledReason}
          >
            Usar recompensa
          </Button>
        )}
      </div>

      {isLoading ? (
        <LoadingState label="Cargando actividad relacionada..." />
      ) : relatedTrackingQuery.error ? (
        <EmptyState
          title="No se pudo cargar la actividad relacionada"
          description="Reintenta más tarde o revisa el estado de la conexión."
          className="min-h-[120px]"
        />
      ) : !hasRelatedActivity ? (
        <EmptyState
          title="Sin actividad relacionada"
          description="Las apuestas y depósitos aparecerán aquí cuando se registren desde esta recompensa o sus condiciones."
          className="min-h-[120px]"
        />
      ) : (
        <div className="space-y-3">
          {relatedBets.length > 0 ? (
            <div className="bg-card overflow-hidden rounded-md border">
              <BetTrackingTable
                bets={relatedBets.map((item) => item.bet)}
                bookmakerAccountLabelById={bookmakerAccountLabelById}
                contextColumn={{
                  header: "Contexto",
                  render: (bet) =>
                    betContextById.get(bet.id) ?? { primary: "Uso" },
                }}
              />
            </div>
          ) : null}

          {relatedDeposits.length > 0 ? (
            <div className="bg-card overflow-hidden rounded-md border">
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
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
