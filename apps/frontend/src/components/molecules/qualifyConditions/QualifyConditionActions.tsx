"use client";

import type { QualifyConditionEntity } from "@matbett/shared";
import { getQualifyConditionLifecyclePolicy } from "@matbett/shared";
import { ArrowRightLeft, Eye, Rows3, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DepositModal } from "@/components/molecules/DepositModal";
import { Button } from "@/components/ui/button";
import type { RewardDepositQualifyConditionFormData } from "@/types/ui";

import {
  getTrackingActionTooltip,
  type PromotionActionData,
} from "./qualify-condition-table.types";

type QualifyConditionActionsProps = {
  condition: QualifyConditionEntity;
  promotionData: PromotionActionData | undefined;
  showRewardAction: boolean;
};

export function QualifyConditionActions({
  condition,
  promotionData,
  showRewardAction,
}: QualifyConditionActionsProps) {
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const primaryReward = condition.linkedRewards[0];
  const lifecycle = getQualifyConditionLifecyclePolicy({
    isPersisted: true,
    conditionType: condition.type,
    conditionStatus: condition.status,
    parents: condition.linkedRewards.map((reward) => ({
      rewardStatus: reward.status,
      phaseStatus: reward.phaseStatus,
      promotionStatus: reward.promotionStatus,
    })),
  });

  const trackingReasons = lifecycle.trackingAction.reasons.map(
    (reason) => reason.message
  );
  const hasDepositTracking =
    condition.type === "DEPOSIT" &&
    condition.trackingStats.depositParticipations > 0;
  const depositAlreadyRegisteredReason =
    "Esta condición de calificación ya tiene un depósito registrado. Edita o elimina ese depósito para registrar otro.";
  const actionReasons = hasDepositTracking
    ? [...trackingReasons, depositAlreadyRegisteredReason]
    : trackingReasons;
  const trackingTooltip = getTrackingActionTooltip(actionReasons);

  const canRegisterBet = lifecycle.betEntry.enabled;
  const canRegisterDeposit =
    lifecycle.depositEntry.enabled && !hasDepositTracking;
  const canOpenDepositModal =
    condition.type === "DEPOSIT" &&
    canRegisterDeposit &&
    Boolean(primaryReward?.id) &&
    Boolean(promotionData?.id);
  const depositConditionForModal:
    | RewardDepositQualifyConditionFormData
    | undefined =
    condition.type === "DEPOSIT"
      ? {
          id: condition.id,
          description: condition.description,
          status: condition.status,
          statusDate: condition.statusDate,
          timeframe: condition.timeframe,
          type: condition.type,
          conditions: condition.conditions,
        }
      : undefined;
  const depositContext =
    canOpenDepositModal && primaryReward && promotionData
      ? {
          promotionId: promotionData.id,
          phaseId: primaryReward.phaseId,
          rewardId: primaryReward.id,
          qualifyConditionId: condition.id,
          bookmakerAccountId: promotionData.bookmakerAccountId,
        }
      : undefined;

  return (
    <div className="flex justify-end gap-0.5">
      {showRewardAction && primaryReward ? (
        <Link href={`/rewards/${primaryReward.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir recompensa"
            aria-label="Abrir recompensa"
          >
            <Rows3 className="h-4 w-4" />
          </Button>
        </Link>
      ) : null}
      <Link href={`/qualify-conditions/${condition.id}`}>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Abrir detalle"
          aria-label="Abrir detalle"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </Link>
      {condition.type === "DEPOSIT" ? (
        <>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={trackingTooltip || "Registrar depósito"}
            aria-label="Registrar depósito"
            disabled={!canOpenDepositModal}
            onClick={() => {
              setIsDepositModalOpen(true);
            }}
          >
            <Wallet className="h-4 w-4" />
          </Button>
          {canOpenDepositModal && primaryReward ? (
            <DepositModal
              isOpen={isDepositModalOpen}
              onClose={() => {
                setIsDepositModalOpen(false);
              }}
              context={depositContext}
              qualifyCondition={depositConditionForModal}
            />
          ) : null}
        </>
      ) : (
        <Link
          href={
            canRegisterBet
              ? `/bets/new/from-qualify-condition/${condition.id}`
              : "#"
          }
          aria-disabled={!canRegisterBet}
          onClick={(event) => {
            if (!canRegisterBet) {
              event.preventDefault();
            }
          }}
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title={trackingTooltip || "Registrar apuesta"}
            aria-label="Registrar apuesta"
            disabled={!canRegisterBet}
          >
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
        </Link>
      )}
    </div>
  );
}
