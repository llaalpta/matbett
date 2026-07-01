"use client";

import {
  calculateStandaloneLegValues,
  isCalculatedBetScenario,
  isPrepaymentScenario,
  isUnmatchedScenario,
  type CalculatedLegValues,
} from "@matbett/shared";
import { useEffect } from "react";
import type { UseFormReturn } from "react-hook-form";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { areNumbersEqual } from "@/utils/numberHelpers";

import type { BetBatchCalculationContext } from "./useBetScenarioCalculationContext";

type BatchLeg = BetBatchFormValues["legs"][number];

function syncLegCalculatedValues(args: {
  form: UseFormReturn<BetBatchFormValues>;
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

function syncUnmatchedAdjustmentMetadata(args: {
  form: UseFormReturn<BetBatchFormValues>;
  hedge1Index: number;
  currentLeg: BatchLeg | undefined;
  adjustment: NonNullable<BetBatchCalculationContext["result"]["adjustment"]>;
}) {
  const { form, hedge1Index, currentLeg, adjustment } = args;

  if (
    adjustment.type !== "UNMATCHED" ||
    !currentLeg?.adjustment ||
    currentLeg.adjustment.type !== "UNMATCHED"
  ) {
    return;
  }

  const nextAdjustment = {
    ...currentLeg.adjustment,
    originalStake: currentLeg.stake,
    activeStake: adjustment.activeStake,
    originalProfit: adjustment.originalProfit,
    originalRisk: adjustment.originalRisk,
    originalYield: adjustment.originalYield,
  };

  if (
    JSON.stringify(currentLeg.adjustment) !== JSON.stringify(nextAdjustment)
  ) {
    form.setValue(`legs.${hedge1Index}.adjustment`, nextAdjustment);
  }
}

function syncPrepaymentAdjustmentMetadata(args: {
  form: UseFormReturn<BetBatchFormValues>;
  mainIndex: number;
  currentLeg: BatchLeg | undefined;
  adjustment: NonNullable<BetBatchCalculationContext["result"]["adjustment"]>;
}) {
  const { form, mainIndex, currentLeg, adjustment } = args;

  if (
    adjustment.type !== "PREPAYMENT" ||
    !currentLeg?.adjustment ||
    currentLeg.adjustment.type !== "PREPAYMENT"
  ) {
    return;
  }

  const nextAdjustment = {
    ...currentLeg.adjustment,
    originalStake: currentLeg.stake,
    originalProfit: adjustment.originalProfit,
    originalRisk: adjustment.originalRisk,
    originalYield: adjustment.originalYield,
  };

  if (
    JSON.stringify(currentLeg.adjustment) !== JSON.stringify(nextAdjustment)
  ) {
    form.setValue(`legs.${mainIndex}.adjustment`, nextAdjustment);
  }
}

export function useBetBatchCalculationSync(args: {
  calculationContext: BetBatchCalculationContext | undefined;
  form: UseFormReturn<BetBatchFormValues>;
  legs: BetBatchFormValues["legs"];
  nextScenarioId: BetBatchFormValues["calculation"]["scenarioId"];
  nextTargetValue: { participationKey: string } | undefined;
  resetCalculationMemory: () => void;
  rememberCalculationContext: (
    calculationContext: BetBatchCalculationContext
  ) => void;
  strategyKind: BetBatchFormValues["strategy"]["kind"];
  totals: { profit: number; risk: number; yield: number };
}) {
  const {
    calculationContext,
    form,
    legs,
    nextScenarioId,
    nextTargetValue,
    resetCalculationMemory,
    rememberCalculationContext,
    strategyKind,
    totals,
  } = args;

  useEffect(() => {
    const currentTargetValue = form.getValues("calculation.target");
    const shouldUseCalculationTarget = strategyKind === "HEDGE";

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
      resetCalculationMemory();
      return;
    }

    const { mainIndex, hedge1Index, hedge2Index, hedge3Index, result } =
      calculationContext;
    const isUnmatchedScenarioId =
      isCalculatedBetScenario(nextScenarioId) &&
      isUnmatchedScenario(nextScenarioId);
    const isPrepaymentScenarioId =
      isCalculatedBetScenario(nextScenarioId) &&
      isPrepaymentScenario(nextScenarioId);
    const main = legs[mainIndex];
    const hedge1 = legs[hedge1Index];
    const hedge2 = hedge2Index >= 0 ? legs[hedge2Index] : undefined;
    const hedge3 = hedge3Index >= 0 ? legs[hedge3Index] : undefined;

    syncLegCalculatedValues({
      form,
      legIndex: mainIndex,
      currentLeg: main,
      nextValues: result.main,
    });
    if (
      !isUnmatchedScenarioId &&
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
    if (isUnmatchedScenarioId && result.adjustment) {
      syncUnmatchedAdjustmentMetadata({
        form,
        hedge1Index,
        currentLeg: hedge1,
        adjustment: result.adjustment,
      });
    }
    if (isPrepaymentScenarioId && result.adjustment) {
      syncPrepaymentAdjustmentMetadata({
        form,
        mainIndex,
        currentLeg: main,
        adjustment: result.adjustment,
      });
    }
    if (result.hedge2 && hedge2Index >= 0) {
      if (
        !calculationContext.isManualHedge2Stake &&
        !areNumbersEqual(hedge2?.stake, result.hedge2.stake)
      ) {
        form.setValue(`legs.${hedge2Index}.stake`, result.hedge2.stake);
      }
      syncLegCalculatedValues({
        form,
        legIndex: hedge2Index,
        currentLeg: hedge2,
        nextValues: result.hedge2,
      });
    }
    if (result.hedge3 && hedge3Index >= 0) {
      if (
        !calculationContext.isManualHedge3Stake &&
        !areNumbersEqual(hedge3?.stake, result.hedge3.stake)
      ) {
        form.setValue(`legs.${hedge3Index}.stake`, result.hedge3.stake);
      }
      syncLegCalculatedValues({
        form,
        legIndex: hedge3Index,
        currentLeg: hedge3,
        nextValues: result.hedge3,
      });
    }

    rememberCalculationContext(calculationContext);
  }, [
    calculationContext,
    form,
    legs,
    nextScenarioId,
    nextTargetValue,
    rememberCalculationContext,
    resetCalculationMemory,
    strategyKind,
    totals,
  ]);
}
