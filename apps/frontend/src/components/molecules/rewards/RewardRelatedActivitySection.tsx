"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { operationalTextClassNames } from "@/components/ui/typography";

import { RewardRelatedActivityPanel } from "./RewardRelatedActivityPanel";

type RewardRelatedActivitySectionProps = {
  rewardId: string;
  relatedTrackingCounts?: {
    relatedBets: number;
    relatedDeposits: number;
    total: number;
  };
  canLaunchBetEntry: boolean;
  betEntryHref?: string;
  betEntryDisabledReason?: string;
};

export function RewardRelatedActivitySection({
  rewardId,
  relatedTrackingCounts,
  canLaunchBetEntry,
  betEntryHref,
  betEntryDisabledReason,
}: RewardRelatedActivitySectionProps) {
  const canUseReward = canLaunchBetEntry && Boolean(betEntryHref);
  const hasRelatedActivity = (relatedTrackingCounts?.total ?? 0) > 0;
  const useRewardAction =
    canUseReward && betEntryHref ? (
      <Link href={betEntryHref}>
        <Button type="button" size="sm">
          Usar recompensa
        </Button>
      </Link>
    ) : (
      <Button type="button" size="sm" disabled title={betEntryDisabledReason}>
        Usar recompensa
      </Button>
    );

  if (!hasRelatedActivity) {
    return (
      <section>
        <RewardRelatedActivityPanel
          rewardId={rewardId}
          relatedTrackingCounts={relatedTrackingCounts}
        />
      </section>
    );
  }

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

        {useRewardAction}
      </div>

      <RewardRelatedActivityPanel
        rewardId={rewardId}
        relatedTrackingCounts={relatedTrackingCounts}
      />
    </section>
  );
}
