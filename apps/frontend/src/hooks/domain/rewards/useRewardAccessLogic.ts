import {
  BonusRolloverUsageTrackingSchema,
  CasinoSpinsUsageTrackingSchema,
  evaluateTimeframeState,
  FreeBetUsageConditionsSchema,
  FreeBetUsageTrackingSchema,
  getRewardLifecyclePolicy,
  type AnchorOccurrences,
  type LifecycleReason,
  TimeframeSchema,
} from "@matbett/shared";
import { useMemo } from "react";

import type { PromotionServerModel, RewardServerModel } from "@/types/hooks";

type RewardAccessLogicParams = {
  isPersisted: boolean;
  rewardType?: RewardServerModel["type"] | string;
  rewardStatus?: RewardServerModel["status"] | string;
  claimMethod?: RewardServerModel["claimMethod"] | string;
  qualifyConditionStatuses?: Array<
    | RewardServerModel["qualifyConditions"][number]["status"]
    | string
    | undefined
  >;
  promotion?: PromotionServerModel | null;
  phaseId?: string;
  promotionStatus?: NonNullable<PromotionServerModel>["status"] | string;
  phaseStatus?:
    | NonNullable<PromotionServerModel>["phases"][number]["status"]
    | string;
  usageTimeframe?: unknown;
  promotionTimeframe?: unknown;
  usageConditions?: unknown;
  usageTracking?: RewardServerModel["usageTracking"] | null;
  anchorOccurrences?: AnchorOccurrences;
};

const resolvePhaseStatus = (
  promotion: PromotionServerModel | null | undefined,
  phaseId: string | undefined,
  phaseStatusOverride: RewardAccessLogicParams["phaseStatus"]
) => {
  if (phaseStatusOverride) {
    return phaseStatusOverride;
  }

  if (!promotion || !phaseId) {
    return undefined;
  }

  return promotion.phases.find((phase) => phase.id === phaseId)?.status;
};

export function useRewardAccessLogic({
  isPersisted,
  rewardType,
  rewardStatus,
  claimMethod,
  qualifyConditionStatuses,
  promotion,
  phaseId,
  promotionStatus,
  phaseStatus,
  usageTimeframe,
  promotionTimeframe,
  usageConditions,
  usageTracking,
  anchorOccurrences,
}: RewardAccessLogicParams) {
  return useMemo(() => {
    const resolvedPromotionStatus = promotionStatus ?? promotion?.status;
    const resolvedPhaseStatus = resolvePhaseStatus(
      promotion,
      phaseId,
      phaseStatus
    );

    const parsedUsageTimeframe = TimeframeSchema.safeParse(usageTimeframe);
    const parsedPromotionTimeframe = TimeframeSchema.safeParse(
      promotionTimeframe ?? promotion?.timeframe
    );
    const usageTimeframeState = evaluateTimeframeState({
      timeframe: parsedUsageTimeframe.success
        ? parsedUsageTimeframe.data
        : null,
      promotionTimeframe: parsedPromotionTimeframe.success
        ? parsedPromotionTimeframe.data
        : null,
      anchorOccurrences,
    });

    const lifecycle = getRewardLifecyclePolicy({
      isPersisted,
      rewardType,
      rewardStatus,
      claimMethod,
      promotionStatus: resolvedPromotionStatus,
      phaseStatus: resolvedPhaseStatus,
      qualifyConditionStatuses,
      usageTimeframeState,
      usageAvailable: resolveRewardUsageAvailable({
        rewardType,
        usageConditions,
        usageTracking,
      }),
    });
    const structureLockedReason = joinReasonMessages(
      lifecycle.structureReasons
    );
    const betEntryDisabledReason = joinReasonMessages(
      lifecycle.betEntry.reasons
    );

    return {
      supportsBetUsage: lifecycle.supportsBetUsage,
      canLaunchBetEntry: lifecycle.betEntry.enabled,
      betEntryDisabledReason,
      betEntryReasons: lifecycle.betEntry.reasons,
      isStructureEditable: lifecycle.canEditStructure,
      structureLockedReason,
      structureReasons: lifecycle.structureReasons,
      statusOptions: lifecycle.statusOptions.map((option) => ({
        value: option.value,
        label: option.label,
        disabled: !option.enabled,
        description:
          option.reasons.length > 0
            ? option.reasons.map((reason) => reason.message).join(" ")
            : undefined,
      })),
      warnings: lifecycle.warnings.map((warning) => warning.message),
      warningReasons: lifecycle.warnings,
    };
  }, [
    claimMethod,
    isPersisted,
    anchorOccurrences,
    phaseId,
    phaseStatus,
    promotion,
    promotionTimeframe,
    promotionStatus,
    qualifyConditionStatuses,
    rewardStatus,
    rewardType,
    usageConditions,
    usageTracking,
    usageTimeframe,
  ]);
}

const joinReasonMessages = (reasons: LifecycleReason[]) =>
  reasons.map((reason) => reason.message).join(" ") || undefined;

function resolveRewardUsageAvailable({
  rewardType,
  usageConditions,
  usageTracking,
}: Pick<
  RewardAccessLogicParams,
  "rewardType" | "usageConditions" | "usageTracking"
>) {
  switch (rewardType) {
    case "FREEBET": {
      const parsedTracking =
        FreeBetUsageTrackingSchema.safeParse(usageTracking);
      const parsedConditions =
        FreeBetUsageConditionsSchema.safeParse(usageConditions);

      if (!parsedTracking.success || !parsedConditions.success) {
        return undefined;
      }

      if (
        parsedConditions.data.mustUseComplete ||
        parsedConditions.data.allowMultipleBets === false
      ) {
        return (
          parsedTracking.data.totalUsed === 0 &&
          parsedTracking.data.remainingBalance > 0
        );
      }

      return parsedTracking.data.remainingBalance > 0;
    }
    case "BET_BONUS_ROLLOVER": {
      const parsedTracking =
        BonusRolloverUsageTrackingSchema.safeParse(usageTracking);
      return parsedTracking.success
        ? parsedTracking.data.remainingRollover > 0
        : undefined;
    }
    case "CASINO_SPINS": {
      const parsedTracking =
        CasinoSpinsUsageTrackingSchema.safeParse(usageTracking);
      return parsedTracking.success
        ? parsedTracking.data.remainingSpins > 0
        : undefined;
    }
    default:
      return undefined;
  }
}
