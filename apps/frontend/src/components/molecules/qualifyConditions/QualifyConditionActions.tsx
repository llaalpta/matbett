"use client";

import type { QualifyConditionEntity } from "@matbett/shared";
import { getQualifyConditionLifecyclePolicy } from "@matbett/shared";
import { ArrowRightLeft, Eye, Rows3, Wallet } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DepositModal } from "@/components/molecules/DepositModal";
import { TableActionButton } from "@/components/ui/table-action-button";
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
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Abrir recompensa"
            tooltip="Abrir recompensa"
            icon={<Rows3 className="h-4 w-4" />}
          />
        </Link>
      ) : null}
      <Link href={`/qualify-conditions/${condition.id}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir condición"
          tooltip="Abrir condición"
          icon={<Eye className="h-4 w-4" />}
        />
      </Link>
      {condition.type === "DEPOSIT" ? (
        <>
          <TableActionButton
            type="button"
            variant="ghost"
            size="sm"
            label="Registrar depósito"
            tooltip={trackingTooltip || "Registrar depósito"}
            icon={<Wallet className="h-4 w-4" />}
            disabled={!canOpenDepositModal}
            onClick={() => {
              setIsDepositModalOpen(true);
            }}
          />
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
        canRegisterBet ? (
          <Link href={`/bets/new/from-qualify-condition/${condition.id}`}>
            <TableActionButton
              variant="ghost"
              size="sm"
              label="Registrar apuesta"
              tooltip="Registrar apuesta"
              icon={<ArrowRightLeft className="h-4 w-4" />}
            />
          </Link>
        ) : (
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Registrar apuesta"
            tooltip={trackingTooltip || "Registrar apuesta"}
            icon={<ArrowRightLeft className="h-4 w-4" />}
            disabled
          />
        )
      )}
    </div>
  );
}
