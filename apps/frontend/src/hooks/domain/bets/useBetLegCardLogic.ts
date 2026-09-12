"use client";

import {
  calculatedBetScenarioIds,
  getAvailableScenarioOptions,
  hedgeAdjustmentTypeOptions,
  isCalculatedBetScenario,
} from "@matbett/shared";
import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { deriveOpposedBetSelectionLabel } from "@/utils/bets";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountType,
} from "@/utils/bookmakerAccounts";

type BetLegCardBookmakerAccount = {
  id: string;
  bookmaker: string;
  accountIdentifier?: string | null;
  bookmakerAccountType?: string | null;
  accountType?: string | null;
};

type UseBetLegCardLogicArgs = {
  legIndex: number;
  mode: "create" | "edit";
  bookmakerAccounts: BetLegCardBookmakerAccount[];
};

function isExchangeAccountType(accountType?: string | null) {
  return accountType === "EXCHANGE";
}

function isAdjustmentCompatibleWithAccountType(
  adjustmentType: string,
  accountType?: string | null
) {
  if (!accountType) {
    return false;
  }

  if (adjustmentType === "UNMATCHED") {
    return isExchangeAccountType(accountType);
  }

  if (adjustmentType === "PREPAYMENT") {
    return !isExchangeAccountType(accountType);
  }

  return false;
}

function filterAdjustmentOptionsForAccountType<T extends { value: string }>(
  options: readonly T[],
  accountType: string | null | undefined,
  legRole: BetBatchFormValues["legs"][number]["legRole"]
) {
  return options.filter((option) => {
    if (!isAdjustmentCompatibleWithAccountType(option.value, accountType)) {
      return false;
    }

    if (option.value === "UNMATCHED") {
      return legRole === "HEDGE1";
    }

    if (option.value === "PREPAYMENT") {
      return legRole === "MAIN";
    }

    return false;
  });
}

function isSingleMatchedBettingLayout(
  operation: BetBatchFormValues["operation"],
  strategy: BetBatchFormValues["strategy"]
) {
  return (
    strategy.kind === "HEDGE" &&
    strategy.strategyType === "MATCHED_BETTING" &&
    operation.lineMode === "SINGLE"
  );
}

export function useBetLegCardLogic({
  legIndex,
  mode,
  bookmakerAccounts,
}: UseBetLegCardLogicArgs) {
  const form = useFormContext<BetBatchFormValues>();
  const leg = useWatch({ control: form.control, name: `legs.${legIndex}` });
  const operation = useWatch({ control: form.control, name: "operation" });
  const strategy = useWatch({ control: form.control, name: "strategy" });
  const scenarioId = useWatch({
    control: form.control,
    name: "calculation.scenarioId",
  });
  const events = useWatch({ control: form.control, name: "events" }) ?? [];
  const allLegs = useWatch({ control: form.control, name: "legs" }) ?? [];

  const bookmakerOptions = useMemo(
    () =>
      bookmakerAccounts.map((account) => ({
        value: account.id,
        label: formatBookmakerAccountLabel(account),
      })),
    [bookmakerAccounts]
  );

  const isMainLeg = leg?.legRole === "MAIN";
  const isHedge1Leg = leg?.legRole === "HEDGE1";
  const mainSelection =
    allLegs.find((candidate) => candidate.legRole === "MAIN")?.selections?.[0]
      ?.selection ?? "";
  const isSingleMatchedLayout = isSingleMatchedBettingLayout(
    operation,
    strategy
  );
  const derivedHedge1Selection = deriveOpposedBetSelectionLabel(mainSelection);
  const sharedEvent = events[0];
  const hideGenericSelections =
    isSingleMatchedLayout && (isMainLeg || isHedge1Leg);
  const hideCalculatedLegMetrics = isCalculatedBetScenario(scenarioId);

  const selectedAccount = bookmakerAccounts.find(
    (account) => account.id === leg?.bookmakerAccountId
  );
  const selectedAccountType = getBookmakerAccountType(selectedAccount);
  const availableAdjustmentTypes =
    mode === "edit" &&
    strategy.kind === "HEDGE" &&
    operation.lineMode === "SINGLE"
      ? getAvailableScenarioOptions({
          scenarioIds: calculatedBetScenarioIds,
          operation: "update",
          strategyType: strategy.strategyType,
          lineMode: operation.lineMode,
          mode: strategy.mode,
          dutchingOptionsCount: strategy.dutchingOptionsCount,
        }).hedgeAdjustmentTypes
      : [];
  const baseAdjustmentOptions = hedgeAdjustmentTypeOptions.filter((option) =>
    availableAdjustmentTypes.includes(option.value)
  );
  const legAdjustmentOptions = filterAdjustmentOptionsForAccountType(
    baseAdjustmentOptions,
    selectedAccountType,
    leg?.legRole
  );
  const shouldRenderAdjustmentSection =
    legAdjustmentOptions.length > 0 && mode === "edit";
  const selectedAdjustment =
    strategy.kind === "HEDGE" ? strategy.hedgeAdjustmentType : undefined;
  const setSelectedAdjustment = (value?: "UNMATCHED" | "PREPAYMENT") => {
    form.setValue("strategy.hedgeAdjustmentType", value);

    if (!value) {
      allLegs.forEach((candidate, candidateIndex) => {
        if (candidate.adjustment) {
          form.setValue(`legs.${candidateIndex}.adjustment`, undefined);
        }
      });
      return;
    }

    const targetRole = value === "UNMATCHED" ? "HEDGE1" : "MAIN";
    allLegs.forEach((candidate, candidateIndex) => {
      if (
        candidate.adjustment &&
        (candidate.legRole !== targetRole ||
          candidate.adjustment.type !== value)
      ) {
        form.setValue(`legs.${candidateIndex}.adjustment`, undefined);
      }
    });

    if (value === "PREPAYMENT") {
      const mainIndex = allLegs.findIndex(
        (candidate) => candidate.legRole === "MAIN"
      );
      const mainLeg = allLegs[mainIndex];

      if (mainIndex >= 0 && mainLeg && !mainLeg.adjustment) {
        form.setValue(`legs.${mainIndex}.adjustment`, {
          type: "PREPAYMENT",
          originalStake: mainLeg.stake,
          originalProfit: mainLeg.profit,
          originalRisk: mainLeg.risk,
          originalYield: mainLeg.yield,
        });
      }
      return;
    }

    const hedge1Index = allLegs.findIndex(
      (candidate) => candidate.legRole === "HEDGE1"
    );
    const hedge1Leg = allLegs[hedge1Index];

    if (hedge1Index >= 0 && hedge1Leg && !hedge1Leg.adjustment) {
      form.setValue(`legs.${hedge1Index}.adjustment`, {
        type: "UNMATCHED",
        matchedStake: hedge1Leg.stake,
        cancelledStake: 0,
        originalStake: hedge1Leg.stake,
        activeStake: hedge1Leg.stake,
        originalProfit: hedge1Leg.profit,
        originalRisk: hedge1Leg.risk,
        originalYield: hedge1Leg.yield,
      });
    }
  };

  return {
    leg,
    operation,
    strategy,
    bookmakerOptions,
    isSingleMatchedLayout,
    isMainLeg,
    sharedEvent,
    derivedHedge1Selection,
    hideGenericSelections,
    hideCalculatedLegMetrics,
    shouldRenderAdjustmentSection,
    legAdjustmentOptions,
    selectedAdjustment,
    setSelectedAdjustment,
  };
}
