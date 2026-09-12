"use client";

import {
  calculateBetBatchTotals,
  deriveScenarioPromoAction,
  getScenarioId,
  type ScenarioOutcomeSummary,
} from "@matbett/shared";
import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";

import { useBetBatchCalculationSync } from "./useBetBatchCalculationSync";
import {
  useBetBatchCalculationTarget,
  type BetBatchCalculationTargetOption,
} from "./useBetBatchCalculationTarget";
import { useBetScenarioCalculationContext } from "./useBetScenarioCalculationContext";

export type { BetBatchCalculationTargetOption, ScenarioOutcomeSummary };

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

  const {
    targetOptions,
    targetOption,
    nextTargetValue,
    targetRewardValue,
    targetRetentionRate,
  } = useBetBatchCalculationTarget({ currentTarget, legs });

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

  const {
    calculationContext,
    resetCalculationMemory,
    rememberCalculationContext,
  } = useBetScenarioCalculationContext({
    scenarioId: nextScenarioId,
    legs,
    rewardValue: targetRewardValue,
    retentionRate: targetRetentionRate,
  });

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
  const hedge3Leg =
    calculationContext !== undefined && calculationContext.hedge3Index >= 0
      ? legs[calculationContext.hedge3Index]
      : legs.find((leg) => leg.legRole === "HEDGE3");

  useBetBatchCalculationSync({
    calculationContext,
    form,
    legs,
    nextScenarioId,
    nextTargetValue,
    resetCalculationMemory,
    rememberCalculationContext,
    strategyKind: strategy.kind,
    totals,
  });

  return {
    scenarioOutcomeSummary,
    totals,
    scenarioId: nextScenarioId,
    shouldShowSummary: scenarioOutcomeSummary !== undefined,
    targetOptions,
    mainLeg,
    hedge1Leg,
    hedge2Leg,
    hedge3Leg,
  };
}
