"use client";

import type { RewardEntity } from "@matbett/shared";
import { ArrowRightLeft, Eye, Rows3 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useRewardAccessLogic } from "@/hooks/domain/rewards/useRewardAccessLogic";

import type { RewardPromotionSummary } from "./reward-list.types";

type RewardActionsProps = {
  reward: RewardEntity;
  promotion: RewardPromotionSummary | undefined;
};

export function RewardActions({ reward, promotion }: RewardActionsProps) {
  const rewardAccess = useRewardAccessLogic({
    isPersisted: true,
    rewardType: reward.type,
    rewardStatus: reward.status,
    claimMethod: reward.claimMethod,
    qualifyConditionStatuses: reward.qualifyConditions.map(
      (condition) => condition.status
    ),
    promotion: promotion?.promotion ?? null,
    phaseId: reward.phaseId,
    usageTimeframe: reward.usageConditions.timeframe,
  });

  return (
    <div className="flex justify-end gap-0.5">
      {promotion ? (
        <Link href={`/promotions/${promotion.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir promoción"
            aria-label="Abrir promoción"
          >
            <Rows3 className="h-4 w-4" />
          </Button>
        </Link>
      ) : null}
      {rewardAccess.supportsBetUsage ? (
        <Link
          href={
            rewardAccess.canLaunchBetEntry
              ? `/bets/new/from-reward/${reward.id}`
              : "#"
          }
          aria-disabled={!rewardAccess.canLaunchBetEntry}
          onClick={(event) => {
            if (!rewardAccess.canLaunchBetEntry) {
              event.preventDefault();
            }
          }}
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={
              rewardAccess.betEntryDisabledReason || "Registrar uso en apuesta"
            }
            aria-label="Registrar uso en apuesta"
            disabled={!rewardAccess.canLaunchBetEntry}
          >
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
        </Link>
      ) : null}
      <Link href={`/rewards/${reward.id}`}>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Abrir recompensa"
          aria-label="Abrir recompensa"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
