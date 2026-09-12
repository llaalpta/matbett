"use client";

import {
  calculateBetScenario,
  isCalculatedBetScenario,
  isGenerateFreebetScenario,
  isUnmatchedScenario,
  shouldUseFourthLeg,
  shouldUseThirdLeg,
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
  hedge3Index: number;
  suggestedHedgeStake: number;
  suggestedHedge2Stake: number;
  suggestedHedge3Stake: number;
  effectiveHedgeStake: number;
  effectiveHedge2Stake: number;
  effectiveHedge3Stake: number;
  isManualHedgeStake: boolean;
  isManualHedge2Stake: boolean;
  isManualHedge3Stake: boolean;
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
  lastSuggestedHedge3Stake: number | undefined;
  isManualHedgeStake: boolean;
  isManualHedge2Stake: boolean;
  isManualHedge3Stake: boolean;
  lastUpstreamSignature: string | undefined;
  rewardValue?: number;
  retentionRate?: number;
}): BetBatchCalculationContext | undefined {
  const {
    scenarioId,
    legs,
    lastSuggestedHedgeStake,
    lastSuggestedHedge2Stake,
    lastSuggestedHedge3Stake,
    isManualHedgeStake,
    isManualHedge2Stake,
    isManualHedge3Stake,
    lastUpstreamSignature,
    rewardValue,
    retentionRate,
  } = args;

  if (!isCalculatedBetScenario(scenarioId)) {
    return undefined;
  }

  if (
    isGenerateFreebetScenario(scenarioId) &&
    (rewardValue === undefined || retentionRate === undefined)
  ) {
    return undefined;
  }

  const mainIndex = legs.findIndex((leg) => leg.legRole === "MAIN");
  const hedge1Index = legs.findIndex((leg) => leg.legRole === "HEDGE1");
  const hedge2Index = legs.findIndex((leg) => leg.legRole === "HEDGE2");
  const hedge3Index = legs.findIndex((leg) => leg.legRole === "HEDGE3");

  if (mainIndex < 0 || hedge1Index < 0) {
    return undefined;
  }

  const mainLeg = legs[mainIndex];
  const hedge1Leg = legs[hedge1Index];
  const hedge2Leg = hedge2Index >= 0 ? legs[hedge2Index] : undefined;
  const hedge3Leg = hedge3Index >= 0 ? legs[hedge3Index] : undefined;

  if (!mainLeg || !hedge1Leg) {
    return undefined;
  }

  const needsThirdLeg = shouldUseThirdLeg(scenarioId);
  const needsFourthLeg = shouldUseFourthLeg(scenarioId);

  if (needsThirdLeg && !hedge2Leg) {
    return undefined;
  }

  if (needsFourthLeg && !hedge3Leg) {
    return undefined;
  }

  const isUnmatchedScenarioId = isUnmatchedScenario(scenarioId);
  const mainStake = toFiniteNumber(mainLeg.stake);
  const mainOdds = toFiniteNumber(mainLeg.odds);
  const mainCommission = toFiniteNumber(mainLeg.commission);
  const hedge1Stake = toFiniteNumber(hedge1Leg.stake);
  const hedge1Odds = toFiniteNumber(hedge1Leg.odds);
  const hedge1Commission = toFiniteNumber(hedge1Leg.commission);
  const hedge2Stake = toFiniteNumber(hedge2Leg?.stake);
  const hedge2Odds = toFiniteNumber(hedge2Leg?.odds);
  const hedge2Commission = toFiniteNumber(hedge2Leg?.commission);
  const hedge3Stake = toFiniteNumber(hedge3Leg?.stake);
  const hedge3Odds = toFiniteNumber(hedge3Leg?.odds);
  const hedge3Commission = toFiniteNumber(hedge3Leg?.commission);
  const unmatchedMatchedStake = toFiniteNumber(
    hedge1Leg.adjustment?.type === "UNMATCHED"
      ? hedge1Leg.adjustment.matchedStake
      : undefined
  );
  const unmatchedCancelledStake = toFiniteNumber(
    hedge1Leg.adjustment?.type === "UNMATCHED"
      ? hedge1Leg.adjustment.cancelledStake
      : undefined
  );

  const upstreamSignature = JSON.stringify({
    mainStake,
    mainOdds,
    mainCommission,
    hedge1Odds,
    hedge1Commission,
    originalHedgeStake: isUnmatchedScenarioId ? hedge1Stake : undefined,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    hedge2Odds,
    hedge2Commission,
    hedge3Odds,
    hedge3Commission,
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
    hedge1Stake: isUnmatchedScenarioId ? hedge1Stake : undefined,
    hedge1Odds,
    hedge1Commission,
    hedge2Odds,
    hedge2Commission,
    hedge3Odds,
    hedge3Commission,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    rewardValue,
    retentionRate,
  });
  const suggestedHedgeStake =
    isUnmatchedScenarioId && isPositiveNumber(hedge1Stake)
      ? hedge1Stake
      : suggestedResult.hedge1.stake;
  const rawSuggestedHedgeStake =
    isUnmatchedScenarioId && isPositiveNumber(hedge1Stake)
      ? hedge1Stake
      : (suggestedResult.rawSuggestedHedgeStake ?? suggestedHedgeStake);
  const suggestedHedge2Stake = suggestedResult.hedge2?.stake ?? 0;
  const rawSuggestedHedge2Stake =
    suggestedResult.rawSuggestedHedge2Stake ?? suggestedHedge2Stake;
  const suggestedHedge3Stake = suggestedResult.hedge3?.stake ?? 0;
  const rawSuggestedHedge3Stake =
    suggestedResult.rawSuggestedHedge3Stake ?? suggestedHedge3Stake;
  const currentHedgeStake = hedge1Stake;
  const currentHedge2Stake = hedge2Stake;
  const currentHedge3Stake = hedge3Stake;
  let nextIsManualHedgeStake = isManualHedgeStake;
  let nextIsManualHedge2Stake = isManualHedge2Stake;
  let nextIsManualHedge3Stake = isManualHedge3Stake;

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

  if (upstreamChanged || !isPositiveNumber(currentHedge3Stake)) {
    nextIsManualHedge3Stake = false;
  } else if (
    isPositiveNumber(lastSuggestedHedge3Stake) &&
    !areNumbersEqual(currentHedge3Stake, lastSuggestedHedge3Stake)
  ) {
    nextIsManualHedge3Stake = true;
  } else if (
    lastSuggestedHedge3Stake === undefined &&
    !areNumbersEqual(currentHedge3Stake, suggestedHedge3Stake)
  ) {
    nextIsManualHedge3Stake = true;
  } else if (areNumbersEqual(currentHedge3Stake, suggestedHedge3Stake)) {
    nextIsManualHedge3Stake = false;
  }

  const effectiveHedgeStake =
    isUnmatchedScenarioId && isPositiveNumber(currentHedgeStake)
      ? currentHedgeStake
      : nextIsManualHedgeStake && isPositiveNumber(currentHedgeStake)
        ? currentHedgeStake
        : rawSuggestedHedgeStake;
  const effectiveHedge2Stake =
    nextIsManualHedge2Stake && isPositiveNumber(currentHedge2Stake)
      ? currentHedge2Stake
      : rawSuggestedHedge2Stake;
  const effectiveHedge3Stake =
    nextIsManualHedge3Stake && isPositiveNumber(currentHedge3Stake)
      ? currentHedge3Stake
      : rawSuggestedHedge3Stake;

  return {
    mainIndex,
    hedge1Index,
    hedge2Index,
    hedge3Index,
    suggestedHedgeStake,
    suggestedHedge2Stake,
    suggestedHedge3Stake,
    effectiveHedgeStake,
    effectiveHedge2Stake,
    effectiveHedge3Stake,
    isManualHedgeStake: nextIsManualHedgeStake,
    isManualHedge2Stake: nextIsManualHedge2Stake,
    isManualHedge3Stake: nextIsManualHedge3Stake,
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
      hedge3Odds,
      hedge3Commission,
      hedge3Stake: effectiveHedge3Stake,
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
  const lastSuggestedHedge3StakeRef = useRef<number | undefined>(undefined);
  const isManualHedgeStakeRef = useRef(false);
  const isManualHedge2StakeRef = useRef(false);
  const isManualHedge3StakeRef = useRef(false);
  const lastUpstreamSignatureRef = useRef<string | undefined>(undefined);

  const calculationContext = useMemo(
    () =>
      buildBetScenarioCalculationContext({
        scenarioId,
        legs,
        lastSuggestedHedgeStake: lastSuggestedHedgeStakeRef.current,
        lastSuggestedHedge2Stake: lastSuggestedHedge2StakeRef.current,
        lastSuggestedHedge3Stake: lastSuggestedHedge3StakeRef.current,
        isManualHedgeStake: isManualHedgeStakeRef.current,
        isManualHedge2Stake: isManualHedge2StakeRef.current,
        isManualHedge3Stake: isManualHedge3StakeRef.current,
        lastUpstreamSignature: lastUpstreamSignatureRef.current,
        rewardValue,
        retentionRate,
      }),
    [legs, retentionRate, rewardValue, scenarioId]
  );

  const resetCalculationMemory = () => {
    lastSuggestedHedgeStakeRef.current = undefined;
    lastSuggestedHedge2StakeRef.current = undefined;
    lastSuggestedHedge3StakeRef.current = undefined;
    isManualHedgeStakeRef.current = false;
    isManualHedge2StakeRef.current = false;
    isManualHedge3StakeRef.current = false;
    lastUpstreamSignatureRef.current = undefined;
  };

  const rememberCalculationContext = (
    nextCalculationContext: BetBatchCalculationContext
  ) => {
    lastSuggestedHedgeStakeRef.current =
      nextCalculationContext.suggestedHedgeStake;
    lastSuggestedHedge2StakeRef.current =
      nextCalculationContext.suggestedHedge2Stake;
    lastSuggestedHedge3StakeRef.current =
      nextCalculationContext.suggestedHedge3Stake;
    isManualHedgeStakeRef.current = nextCalculationContext.isManualHedgeStake;
    isManualHedge2StakeRef.current = nextCalculationContext.isManualHedge2Stake;
    isManualHedge3StakeRef.current = nextCalculationContext.isManualHedge3Stake;
    lastUpstreamSignatureRef.current = nextCalculationContext.upstreamSignature;
  };

  return {
    calculationContext,
    resetCalculationMemory,
    rememberCalculationContext,
  };
}
