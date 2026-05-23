"use client";

import Link from "next/link";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useRewardRelatedTracking } from "@/hooks/api/useRewards";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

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
  const usageBets =
    relatedTrackingQuery.data?.relatedBets.filter(
      (item) => item.context.role === "USAGE"
    ) ?? [];
  const canUseReward = canLaunchBetEntry && Boolean(betEntryHref);
  const isLoading =
    relatedTrackingQuery.isLoading || bookmakerAccountsQuery.isLoading;

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">Tracking de uso</h2>
          <p className="text-muted-foreground text-sm">
            Apuestas registradas para utilizar esta recompensa. El tracking de
            calificación se revisa en cada condición.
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
        <LoadingState label="Cargando tracking de uso..." />
      ) : relatedTrackingQuery.error ? (
        <EmptyState
          title="No se pudo cargar el tracking de uso"
          description="Reintenta más tarde o revisa el estado de la conexión."
          className="min-h-[120px]"
        />
      ) : usageBets.length === 0 ? (
        <EmptyState
          title="Sin tracking de uso"
          description="Las apuestas de uso aparecerán aquí cuando se registren desde esta recompensa."
          className="min-h-[120px]"
        />
      ) : (
        <div className="bg-card overflow-hidden rounded-md border">
          <BetTrackingTable
            bets={usageBets.map((item) => item.bet)}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
          />
        </div>
      )}
    </section>
  );
}
