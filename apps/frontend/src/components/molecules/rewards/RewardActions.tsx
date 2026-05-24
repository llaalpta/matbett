"use client";

import type { RewardEntity } from "@matbett/shared";
import { ArrowRightLeft, Eye, Rows3 } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";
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
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Abrir promoción"
            tooltip="Abrir promoción"
            icon={<Rows3 className="h-4 w-4" />}
          />
        </Link>
      ) : null}
      {rewardAccess.supportsBetUsage ? (
        rewardAccess.canLaunchBetEntry ? (
          <Link href={`/bets/new/from-reward/${reward.id}`}>
            <TableActionButton
              variant="ghost"
              size="sm"
              label="Registrar uso en apuesta"
              tooltip="Registrar uso en apuesta"
              icon={<ArrowRightLeft className="h-4 w-4" />}
            />
          </Link>
        ) : (
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Registrar uso en apuesta"
            tooltip={
              rewardAccess.betEntryDisabledReason || "Registrar uso en apuesta"
            }
            icon={<ArrowRightLeft className="h-4 w-4" />}
            disabled
          />
        )
      ) : null}
      <Link href={`/rewards/${reward.id}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir recompensa"
          tooltip="Abrir recompensa"
          icon={<Eye className="h-4 w-4" />}
        />
      </Link>
    </div>
  );
}
