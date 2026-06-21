"use client";

import {
  calculateBetScenario,
  isCalculatedBetScenario,
  type BetScenarioResult,
} from "@matbett/shared";
import { useMemo, useRef } from "react";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { areNumbersEqual, isPositiveNumber } from "@/utils/numberHelpers";

type BatchLeg = BetBatchFormValues["legs"][number];

export type BetBatchCalculationContext = {
  mainIndex: number;
  hedge1Index: number;
  hedge2Index: number;
  suggestedHedgeStake: number;
  suggestedHedge2Stake: number;
  effectiveHedgeStake: number;
  effectiveHedge2Stake: number;
  isManualHedgeStake: boolean;
  isManualHedge2Stake: boolean;
  upstreamSignature: string;
  result: BetScenarioResult;
};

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

function buildBetScenarioCalculationContext(args: {
  scenarioId: string | undefined;
  legs: BetBatchFormValues["legs"];
  lastSuggestedHedgeStake: number | undefined;
  lastSuggestedHedge2Stake: number | undefined;
  isManualHedgeStake: boolean;
  isManualHedge2Stake: boolean;
  lastUpstreamSignature: string | undefined;
  rewardValue?: number;
  retentionRate?: number;
}): BetBatchCalculationContext | undefined {
  const {
    scenarioId,
    legs,
    lastSuggestedHedgeStake,
    lastSuggestedHedge2Stake,
    isManualHedgeStake,
    isManualHedge2Stake,
    lastUpstreamSignature,
    rewardValue,
    retentionRate,
  } = args;

  if (!isCalculatedBetScenario(scenarioId)) {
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
    scenarioId.endsWith("_UNMATCHED") ||
    scenarioId.endsWith("_PREPAYMENT") ||
    scenarioId.startsWith("SINGLE_DUTCHING_3_OPTIONS_") ||
    scenarioId.startsWith("COMBINED_2_");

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
    hedge1Odds,
    hedge1Commission,
    originalHedgeStake: isUnmatchedScenario ? hedge1Stake : undefined,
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

  const suggestedResult = calculateBetScenario({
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
  const suggestedHedge2Stake = suggestedResult.hedge2?.stake ?? 0;
  const rawSuggestedHedge2Stake =
    suggestedResult.rawSuggestedHedge2Stake ?? suggestedHedge2Stake;
  const currentHedgeStake = hedge1Stake;
  const currentHedge2Stake = hedge2Stake;
  let nextIsManualHedgeStake = isManualHedgeStake;
  let nextIsManualHedge2Stake = isManualHedge2Stake;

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

  if (upstreamChanged || !isPositiveNumber(currentHedge2Stake)) {
    nextIsManualHedge2Stake = false;
  } else if (
    isPositiveNumber(lastSuggestedHedge2Stake) &&
    !areNumbersEqual(currentHedge2Stake, lastSuggestedHedge2Stake)
  ) {
    nextIsManualHedge2Stake = true;
  } else if (
    lastSuggestedHedge2Stake === undefined &&
    !areNumbersEqual(currentHedge2Stake, suggestedHedge2Stake)
  ) {
    nextIsManualHedge2Stake = true;
  } else if (areNumbersEqual(currentHedge2Stake, suggestedHedge2Stake)) {
    nextIsManualHedge2Stake = false;
  }

  const effectiveHedgeStake =
    isUnmatchedScenario && isPositiveNumber(currentHedgeStake)
      ? currentHedgeStake
      : nextIsManualHedgeStake && isPositiveNumber(currentHedgeStake)
        ? currentHedgeStake
        : rawSuggestedHedgeStake;
  const effectiveHedge2Stake =
    nextIsManualHedge2Stake && isPositiveNumber(currentHedge2Stake)
      ? currentHedge2Stake
      : rawSuggestedHedge2Stake;

  return {
    mainIndex,
    hedge1Index,
    hedge2Index,
    suggestedHedgeStake,
    suggestedHedge2Stake,
    effectiveHedgeStake,
    effectiveHedge2Stake,
    isManualHedgeStake: nextIsManualHedgeStake,
    isManualHedge2Stake: nextIsManualHedge2Stake,
    upstreamSignature,
    result: calculateBetScenario({
      scenarioId,
      mainStake,
      mainOdds,
      mainCommission,
      hedge1Odds,
      hedge1Commission,
      hedge2Odds,
      hedge2Commission,
      hedge2Stake: effectiveHedge2Stake,
      unmatchedMatchedStake,
      unmatchedCancelledStake,
      rewardValue,
      retentionRate,
      hedge1Stake: effectiveHedgeStake,
    }),
  };
}

export function useBetScenarioCalculationContext(args: {
  scenarioId: string | undefined;
  legs: BatchLeg[];
  rewardValue?: number;
  retentionRate?: number;
}) {
  const { scenarioId, legs, rewardValue, retentionRate } = args;
  const lastSuggestedHedgeStakeRef = useRef<number | undefined>(undefined);
  const lastSuggestedHedge2StakeRef = useRef<number | undefined>(undefined);
  const isManualHedgeStakeRef = useRef(false);
  const isManualHedge2StakeRef = useRef(false);
  const lastUpstreamSignatureRef = useRef<string | undefined>(undefined);

  const calculationContext = useMemo(
    () =>
      buildBetScenarioCalculationContext({
        scenarioId,
        legs,
        lastSuggestedHedgeStake: lastSuggestedHedgeStakeRef.current,
        lastSuggestedHedge2Stake: lastSuggestedHedge2StakeRef.current,
        isManualHedgeStake: isManualHedgeStakeRef.current,
        isManualHedge2Stake: isManualHedge2StakeRef.current,
        lastUpstreamSignature: lastUpstreamSignatureRef.current,
        rewardValue,
        retentionRate,
      }),
    [legs, retentionRate, rewardValue, scenarioId]
  );

  const resetCalculationMemory = () => {
    lastSuggestedHedgeStakeRef.current = undefined;
    lastSuggestedHedge2StakeRef.current = undefined;
    isManualHedgeStakeRef.current = false;
    isManualHedge2StakeRef.current = false;
    lastUpstreamSignatureRef.current = undefined;
  };

  const rememberCalculationContext = (
    nextCalculationContext: BetBatchCalculationContext
  ) => {
    lastSuggestedHedgeStakeRef.current =
      nextCalculationContext.suggestedHedgeStake;
    lastSuggestedHedge2StakeRef.current =
      nextCalculationContext.suggestedHedge2Stake;
    isManualHedgeStakeRef.current =
      nextCalculationContext.isManualHedgeStake;
    isManualHedge2StakeRef.current =
      nextCalculationContext.isManualHedge2Stake;
    lastUpstreamSignatureRef.current =
      nextCalculationContext.upstreamSignature;
  };

  return {
    calculationContext,
    resetCalculationMemory,
    rememberCalculationContext,
  };
}
