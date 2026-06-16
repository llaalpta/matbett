"use client";

import {
  calculateBetBatchTotals,
  calculateSingleMatchedBettingScenario,
  calculateStandaloneLegValues,
  deriveScenarioPromoAction,
  getScenarioId,
  isSingleMatchedBettingCalculatedScenario,
  type CalculatedLegValues,
  type ScenarioOutcomeSummary,
  type SingleMatchedBettingScenarioResult,
} from "@matbett/shared";
import { useEffect, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { useReward } from "@/hooks/api/useRewards";
import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { areNumbersEqual, isPositiveNumber } from "@/utils/numberHelpers";

type BatchLeg = BetBatchFormValues["legs"][number];
type CalculationTargetParticipation = NonNullable<
  BatchLeg["participations"]
>[number];

export type BetBatchCalculationTargetOption = {
  value: string;
  label: string;
  participation: CalculationTargetParticipation;
};

export type { ScenarioOutcomeSummary };

type BetBatchCalculationContext = {
  mainIndex: number;
  hedge1Index: number;
  hedge2Index: number;
  suggestedHedgeStake: number;
  suggestedHedge2Stake: number;
  effectiveHedgeStake: number;
  isManualHedgeStake: boolean;
  upstreamSignature: string;
  result: SingleMatchedBettingScenarioResult;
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

function resolveBetBatchScenarioId(
  operation: BetBatchFormValues["operation"],
  strategy: BetBatchFormValues["strategy"],
  targetOption: BetBatchCalculationTargetOption | undefined,
  targetOptions: readonly BetBatchCalculationTargetOption[]
) {
  if (strategy.kind !== "HEDGE") {
    return undefined;
  }

  if (targetOptions.length > 0 && !targetOption) {
    return undefined;
  }

  return getScenarioId({
    strategyType: strategy.strategyType,
    lineMode: operation.lineMode ?? "SINGLE",
    mode: strategy.mode,
    dutchingOptionsCount: strategy.dutchingOptionsCount,
    hedgeAdjustmentType: strategy.hedgeAdjustmentType,
    promoAction: deriveScenarioPromoAction(targetOption?.participation),
  });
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

function syncLegCalculatedValues(args: {
  form: ReturnType<typeof useFormContext<BetBatchFormValues>>;
  legIndex: number;
  currentLeg: BatchLeg | undefined;
  nextValues: CalculatedLegValues;
  syncStake?: boolean;
}) {
  const { form, legIndex, currentLeg, nextValues, syncStake = false } = args;

  if (syncStake && !areNumbersEqual(currentLeg?.stake, nextValues.stake)) {
    form.setValue(`legs.${legIndex}.stake`, nextValues.stake);
  }
  if (!areNumbersEqual(currentLeg?.profit, nextValues.profit)) {
    form.setValue(`legs.${legIndex}.profit`, nextValues.profit);
  }
  if (!areNumbersEqual(currentLeg?.risk, nextValues.risk)) {
    form.setValue(`legs.${legIndex}.risk`, nextValues.risk);
  }
  if (!areNumbersEqual(currentLeg?.yield, nextValues.yield)) {
    form.setValue(`legs.${legIndex}.yield`, nextValues.yield);
  }
}

function toFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsedValue = Number(value);

    return Number.isFinite(parsedValue) ? parsedValue : undefined;
  }

  return undefined;
}

function buildSingleMatchedCalculationContext(args: {
  scenarioId: string | undefined;
  legs: BetBatchFormValues["legs"];
  lastSuggestedHedgeStake: number | undefined;
  isManualHedgeStake: boolean;
  lastUpstreamSignature: string | undefined;
  rewardValue?: number;
  retentionRate?: number;
}): BetBatchCalculationContext | undefined {
  const {
    scenarioId,
    legs,
    lastSuggestedHedgeStake,
    isManualHedgeStake,
    lastUpstreamSignature,
    rewardValue,
    retentionRate,
  } = args;

  if (!isSingleMatchedBettingCalculatedScenario(scenarioId)) {
    return undefined;
  }

  if (
    scenarioId.endsWith("_GENERATE_FREEBET") &&
    (rewardValue === undefined || retentionRate === undefined)
  ) {
    return undefined;
  }

  const mainIndex = legs.findIndex((leg) => leg.legRole === "MAIN");
  const hedge1Index = legs.findIndex((leg) => leg.legRole === "HEDGE1");
  const hedge2Index = legs.findIndex((leg) => leg.legRole === "HEDGE2");

  if (mainIndex < 0 || hedge1Index < 0) {
    return undefined;
  }

  const mainLeg = legs[mainIndex];
  const hedge1Leg = legs[hedge1Index];
  const hedge2Leg = hedge2Index >= 0 ? legs[hedge2Index] : undefined;

  if (!mainLeg || !hedge1Leg) {
    return undefined;
  }

  const needsThirdLeg =
    scenarioId.endsWith("_UNMATCHED") || scenarioId.endsWith("_PREPAYMENT");

  if (needsThirdLeg && !hedge2Leg) {
    return undefined;
  }

  const isUnmatchedScenario = scenarioId.endsWith("_UNMATCHED");
  const mainStake = toFiniteNumber(mainLeg.stake);
  const mainOdds = toFiniteNumber(mainLeg.odds);
  const mainCommission = toFiniteNumber(mainLeg.commission);
  const hedge1Stake = toFiniteNumber(hedge1Leg.stake);
  const hedge1Odds = toFiniteNumber(hedge1Leg.odds);
  const hedge1Commission = toFiniteNumber(hedge1Leg.commission);
  const hedge2Stake = toFiniteNumber(hedge2Leg?.stake);
  const hedge2Odds = toFiniteNumber(hedge2Leg?.odds);
  const hedge2Commission = toFiniteNumber(hedge2Leg?.commission);
  const unmatchedMatchedStake = toFiniteNumber(
    hedge1Leg.adjustment?.matchedStake
  );
  const unmatchedCancelledStake = toFiniteNumber(
    hedge1Leg.adjustment?.cancelledStake
  );

  const upstreamSignature = JSON.stringify({
    mainStake,
    mainOdds,
    mainCommission,
    hedge1Stake,
    hedge1Odds,
    hedge1Commission,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    hedge2Odds,
    hedge2Commission,
    rewardValue,
    retentionRate,
  });
  const upstreamChanged =
    lastUpstreamSignature !== undefined &&
    lastUpstreamSignature !== upstreamSignature;

  const suggestedResult = calculateSingleMatchedBettingScenario({
    scenarioId,
    mainStake,
    mainOdds,
    mainCommission,
    hedge1Stake: isUnmatchedScenario ? hedge1Stake : undefined,
    hedge1Odds,
    hedge1Commission,
    hedge2Odds,
    hedge2Commission,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    rewardValue,
    retentionRate,
  });
  const suggestedHedgeStake =
    isUnmatchedScenario && isPositiveNumber(hedge1Stake)
      ? hedge1Stake
      : suggestedResult.hedge1.stake;
  const rawSuggestedHedgeStake =
    isUnmatchedScenario && isPositiveNumber(hedge1Stake)
      ? hedge1Stake
      : (suggestedResult.rawSuggestedHedgeStake ?? suggestedHedgeStake);
  const currentHedgeStake = hedge1Stake;
  let nextIsManualHedgeStake = isManualHedgeStake;

  if (upstreamChanged || !isPositiveNumber(currentHedgeStake)) {
    nextIsManualHedgeStake = false;
  } else if (
    isPositiveNumber(lastSuggestedHedgeStake) &&
    !areNumbersEqual(currentHedgeStake, lastSuggestedHedgeStake)
  ) {
    nextIsManualHedgeStake = true;
  } else if (
    lastSuggestedHedgeStake === undefined &&
    !areNumbersEqual(currentHedgeStake, suggestedHedgeStake)
  ) {
    nextIsManualHedgeStake = true;
  } else if (areNumbersEqual(currentHedgeStake, suggestedHedgeStake)) {
    nextIsManualHedgeStake = false;
  }

  const effectiveHedgeStake =
    isUnmatchedScenario && isPositiveNumber(currentHedgeStake)
      ? currentHedgeStake
      : nextIsManualHedgeStake && isPositiveNumber(currentHedgeStake)
        ? currentHedgeStake
        : rawSuggestedHedgeStake;

  return {
    mainIndex,
    hedge1Index,
    hedge2Index,
    suggestedHedgeStake,
    suggestedHedge2Stake: suggestedResult.hedge2?.stake ?? 0,
    effectiveHedgeStake,
    isManualHedgeStake: nextIsManualHedgeStake,
    upstreamSignature,
    result: calculateSingleMatchedBettingScenario({
      scenarioId,
      mainStake,
      mainOdds,
      mainCommission,
      hedge1Odds,
      hedge1Commission,
      hedge2Odds,
      hedge2Commission,
      hedge2Stake,
      unmatchedMatchedStake,
      unmatchedCancelledStake,
      rewardValue,
      retentionRate,
      hedge1Stake: effectiveHedgeStake,
    }),
  };
}

export function useBetBatchSummaryLogic() {
  const form = useFormContext<BetBatchFormValues>();
  const strategy = useWatch({ control: form.control, name: "strategy" });
  const operation = useWatch({ control: form.control, name: "operation" });
  const watchedLegs = useWatch({ control: form.control, name: "legs" });
  const legs = useMemo(() => watchedLegs ?? [], [watchedLegs]);
  const currentTarget = useWatch({
    control: form.control,
    name: "calculation.target.participationKey",
  });
  const lastSuggestedHedgeStakeRef = useRef<number | undefined>(undefined);
  const isManualHedgeStakeRef = useRef(false);
  const lastUpstreamSignatureRef = useRef<string | undefined>(undefined);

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
  const targetRewardValue =
    targetReward?.type === "FREEBET" ? targetReward.value : undefined;
  const targetRetentionRate =
    targetReward?.type === "FREEBET"
      ? targetReward.typeSpecificFields.retentionRate
      : undefined;
  const nextScenarioId = useMemo(
    () =>
      resolveBetBatchScenarioId(
        operation,
        strategy,
        targetOption,
        targetOptions
      ),
    [operation, strategy, targetOption, targetOptions]
  );
  const calculationContext = useMemo(
    () =>
      buildSingleMatchedCalculationContext({
        scenarioId: nextScenarioId,
        legs,
        lastSuggestedHedgeStake: lastSuggestedHedgeStakeRef.current,
        isManualHedgeStake: isManualHedgeStakeRef.current,
        lastUpstreamSignature: lastUpstreamSignatureRef.current,
        rewardValue: targetRewardValue,
        retentionRate: targetRetentionRate,
      }),
    [legs, nextScenarioId, targetRetentionRate, targetRewardValue]
  );
  const scenarioOutcomeSummary = calculationContext?.result.outcomes;
  const totals = useMemo(
    () => calculateBetBatchTotals({ legs, scenarioOutcomeSummary }),
    [legs, scenarioOutcomeSummary]
  );
  const mainLeg =
    calculationContext !== undefined
      ? legs[calculationContext.mainIndex]
      : legs.find((leg) => leg.legRole === "MAIN");
  const hedge1Leg =
    calculationContext !== undefined
      ? legs[calculationContext.hedge1Index]
      : legs.find((leg) => leg.legRole === "HEDGE1");
  const hedge2Leg =
    calculationContext !== undefined && calculationContext.hedge2Index >= 0
      ? legs[calculationContext.hedge2Index]
      : legs.find((leg) => leg.legRole === "HEDGE2");

  useEffect(() => {
    const currentTargetValue = form.getValues("calculation.target");
    const shouldUseCalculationTarget = strategy.kind === "HEDGE";

    if (
      (!shouldUseCalculationTarget || !nextTargetValue) &&
      currentTargetValue
    ) {
      form.setValue("calculation.target", undefined);
    } else if (
      shouldUseCalculationTarget &&
      nextTargetValue &&
      currentTargetValue?.participationKey !== nextTargetValue.participationKey
    ) {
      form.setValue("calculation.target", nextTargetValue);
    }

    if (form.getValues("profit") !== totals.profit) {
      form.setValue("profit", totals.profit);
    }
    if (form.getValues("risk") !== totals.risk) {
      form.setValue("risk", totals.risk);
    }
    if (form.getValues("yield") !== totals.yield) {
      form.setValue("yield", totals.yield);
    }
    if (form.getValues("calculation.scenarioId") !== nextScenarioId) {
      form.setValue("calculation.scenarioId", nextScenarioId);
    }

    if (!calculationContext) {
      legs.forEach((leg, legIndex) => {
        syncLegCalculatedValues({
          form,
          legIndex,
          currentLeg: leg,
          nextValues: calculateStandaloneLegValues(leg),
        });
      });
      lastSuggestedHedgeStakeRef.current = undefined;
      isManualHedgeStakeRef.current = false;
      lastUpstreamSignatureRef.current = undefined;
      return;
    }

    const { mainIndex, hedge1Index, hedge2Index, result } = calculationContext;
    const main = legs[mainIndex];
    const hedge1 = legs[hedge1Index];
    const hedge2 = hedge2Index >= 0 ? legs[hedge2Index] : undefined;

    syncLegCalculatedValues({
      form,
      legIndex: mainIndex,
      currentLeg: main,
      nextValues: result.main,
    });
    if (
      !nextScenarioId?.endsWith("_UNMATCHED") &&
      !calculationContext.isManualHedgeStake &&
      !areNumbersEqual(hedge1?.stake, result.hedge1.stake)
    ) {
      form.setValue(`legs.${hedge1Index}.stake`, result.hedge1.stake);
    }
    syncLegCalculatedValues({
      form,
      legIndex: hedge1Index,
      currentLeg: hedge1,
      nextValues: result.hedge1,
    });
    if (result.hedge2 && hedge2Index >= 0) {
      if (!areNumbersEqual(hedge2?.stake, result.hedge2.stake)) {
        form.setValue(`legs.${hedge2Index}.stake`, result.hedge2.stake);
      }
      syncLegCalculatedValues({
        form,
        legIndex: hedge2Index,
        currentLeg: hedge2,
        nextValues: result.hedge2,
      });
    }

    lastSuggestedHedgeStakeRef.current = calculationContext.suggestedHedgeStake;
    isManualHedgeStakeRef.current = calculationContext.isManualHedgeStake;
    lastUpstreamSignatureRef.current = calculationContext.upstreamSignature;
  }, [
    calculationContext,
    form,
    legs,
    nextScenarioId,
    nextTargetValue,
    strategy.kind,
    totals,
  ]);

  return {
    scenarioOutcomeSummary,
    totals,
    scenarioId: nextScenarioId,
    shouldShowSummary: scenarioOutcomeSummary !== undefined,
    targetOptions,
    mainLeg,
    hedge1Leg,
    hedge2Leg,
  };
}
