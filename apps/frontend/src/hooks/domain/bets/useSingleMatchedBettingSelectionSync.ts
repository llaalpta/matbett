"use client";

import { useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";

function deriveOpposedSelectionLabel(selection?: string) {
  const normalizedSelection = selection?.trim();

  if (!normalizedSelection) {
    return "";
  }

  return `En contra de ${normalizedSelection}`;
}

function isSingleHedgeLayout(
  operation: BetBatchFormValues["operation"],
  strategy: BetBatchFormValues["strategy"]
) {
  return strategy.kind === "HEDGE" && operation.lineMode === "SINGLE";
}

export function useSingleMatchedBettingSelectionSync() {
  const form = useFormContext<BetBatchFormValues>();
  const operation = useWatch({ control: form.control, name: "operation" });
  const strategy = useWatch({ control: form.control, name: "strategy" });
  const watchedLegs = useWatch({ control: form.control, name: "legs" });
  const legs = useMemo(() => watchedLegs ?? [], [watchedLegs]);
  const mainSelection =
    legs.find((candidate) => candidate.legRole === "MAIN")?.selections?.[0]
      ?.selection ?? "";
  const isSingleHedgeLayoutActive = isSingleHedgeLayout(operation, strategy);
  const derivedHedge1Selection = deriveOpposedSelectionLabel(mainSelection);

  useEffect(() => {
    if (!isSingleHedgeLayoutActive || strategy.kind !== "HEDGE") {
      return;
    }

    const mainIndex = legs.findIndex((leg) => leg.legRole === "MAIN");
    const hedge1Index = legs.findIndex((leg) => leg.legRole === "HEDGE1");
    const hedge2Index = legs.findIndex((leg) => leg.legRole === "HEDGE2");

    if (mainIndex < 0) {
      return;
    }

    if (strategy.strategyType === "MATCHED_BETTING" && hedge1Index >= 0) {
      const currentHedge1Selection =
        legs[hedge1Index]?.selections?.[0]?.selection ?? "";

      if (currentHedge1Selection !== derivedHedge1Selection) {
        form.setValue(
          `legs.${hedge1Index}.selections.0.selection`,
          derivedHedge1Selection
        );
      }
    }

    if (hedge2Index < 0) {
      return;
    }

    const nextHedge2Selection =
      strategy.hedgeAdjustmentType === "UNMATCHED"
        ? derivedHedge1Selection
        : strategy.hedgeAdjustmentType === "PREPAYMENT"
          ? mainSelection
          : "";

    if (!nextHedge2Selection) {
      return;
    }

    const currentHedge2Selection =
      legs[hedge2Index]?.selections?.[0]?.selection ?? "";

    if (currentHedge2Selection !== nextHedge2Selection) {
      form.setValue(
        `legs.${hedge2Index}.selections.0.selection`,
        nextHedge2Selection
      );
    }
  }, [
    derivedHedge1Selection,
    form,
    isSingleHedgeLayoutActive,
    legs,
    mainSelection,
    strategy,
  ]);
}
