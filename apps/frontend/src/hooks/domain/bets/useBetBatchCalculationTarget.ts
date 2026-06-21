"use client";

import { useMemo } from "react";

import { useReward } from "@/hooks/api/useRewards";
import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";

type BatchLeg = BetBatchFormValues["legs"][number];
type CalculationTargetParticipation = NonNullable<
  BatchLeg["participations"]
>[number];

export type BetBatchCalculationTargetOption = {
  value: string;
  label: string;
  participation: CalculationTargetParticipation;
};

function buildBetBatchCalculationTargetOptions(
  legs: BetBatchFormValues["legs"]
): BetBatchCalculationTargetOption[] {
  return legs.flatMap((leg, legIndex) =>
    (leg.participations ?? [])
      .filter((participation) => participation.contributesToTracking)
      .map((participation, participationIndex) => ({
        value: participation.participationKey,
        label: `${leg.legRole ?? `LEG ${legIndex + 1}`} · ${participation.kind} · ${participation.rewardType} · ${participationIndex + 1}`,
        participation,
      }))
  );
}

function resolveBetBatchCalculationTargetValue(
  currentTarget: string | undefined,
  targetOptions: readonly BetBatchCalculationTargetOption[]
) {
  if (targetOptions.length === 0) {
    return undefined;
  }

  const firstTarget = targetOptions[0];
  const matchingTarget = targetOptions.find(
    (option) => option.value === currentTarget
  );

  return {
    participationKey: matchingTarget?.value ?? firstTarget.value,
  };
}

function resolveTargetRewardId(
  targetOption: BetBatchCalculationTargetOption | undefined
) {
  const participation = targetOption?.participation;

  if (!participation) {
    return undefined;
  }

  return participation.kind === "QUALIFY_TRACKING"
    ? participation.calculationRewardId
    : participation.rewardId;
}

export function useBetBatchCalculationTarget(args: {
  currentTarget: string | undefined;
  legs: BetBatchFormValues["legs"];
}) {
  const { currentTarget, legs } = args;
  const targetOptions = useMemo(
    () => buildBetBatchCalculationTargetOptions(legs),
    [legs]
  );
  const nextTargetValue = useMemo(
    () => resolveBetBatchCalculationTargetValue(currentTarget, targetOptions),
    [currentTarget, targetOptions]
  );
  const targetOption = useMemo(
    () =>
      nextTargetValue
        ? targetOptions.find(
            (option) => option.value === nextTargetValue.participationKey
          )
        : undefined,
    [nextTargetValue, targetOptions]
  );
  const targetRewardId = useMemo(
    () => resolveTargetRewardId(targetOption),
    [targetOption]
  );
  const { data: targetReward } = useReward(targetRewardId);

  return {
    targetOptions,
    targetOption,
    nextTargetValue,
    targetRewardValue:
      targetReward?.type === "FREEBET" ? targetReward.value : undefined,
    targetRetentionRate:
      targetReward?.type === "FREEBET"
        ? targetReward.typeSpecificFields.retentionRate
        : undefined,
  };
}
