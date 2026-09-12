"use client";

import {
  calculateOpenExposure,
  calculateSuggestedActualProfit,
  deriveBetSide,
  isSettledBetStatus,
  normalizeAllocationToExposure,
  roundMoney,
} from "@matbett/shared";
import { useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";

import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { areNumbersEqual } from "@/utils/numberHelpers";

type BatchLeg = BetBatchFormValues["legs"][number];

export function useBetLegAccountingSync(args: {
  legIndex: number;
  leg: BatchLeg | undefined;
  strategy: BetBatchFormValues["strategy"];
}) {
  const { legIndex, leg, strategy } = args;
  const form = useFormContext<BetBatchFormValues>();
  const previousExposureRef = useRef<number | undefined>(undefined);
  const previousStatusRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!leg) {
      return;
    }

    const status = leg.status ?? "PENDING";
    const side = deriveBetSide({
      strategy: {
        kind: strategy.kind,
        strategyType:
          strategy.kind === "HEDGE" ? strategy.strategyType : undefined,
      },
      legRole: leg.legRole,
    });
    const exposure = calculateOpenExposure({
      side,
      stake: leg.stake,
      risk: leg.risk,
    });
    const currentAllocation = leg.stakeAllocation;
    const allocationTotal = roundMoney(
      (currentAllocation?.real ?? 0) +
        (currentAllocation?.bonus ?? 0) +
        (currentAllocation?.freebet ?? 0)
    );
    const shouldInitializeAllocation =
      !currentAllocation || (allocationTotal === 0 && exposure > 0);
    const shouldAdjustAllocation =
      previousExposureRef.current !== undefined &&
      !areNumbersEqual(previousExposureRef.current, exposure);

    if (shouldInitializeAllocation || shouldAdjustAllocation) {
      const nextAllocation = normalizeAllocationToExposure({
        allocation: currentAllocation,
        exposure,
      });

      if (
        !areNumbersEqual(currentAllocation?.real, nextAllocation.real) ||
        !areNumbersEqual(currentAllocation?.bonus, nextAllocation.bonus) ||
        !areNumbersEqual(currentAllocation?.freebet, nextAllocation.freebet)
      ) {
        form.setValue(`legs.${legIndex}.stakeAllocation`, nextAllocation);
      }
    }

    previousExposureRef.current = exposure;

    if (!isSettledBetStatus(status)) {
      if (leg.actualProfit !== null && leg.actualProfit !== undefined) {
        form.setValue(`legs.${legIndex}.actualProfit`, null);
      }
      previousStatusRef.current = status;
      return;
    }

    const statusChanged = previousStatusRef.current !== status;
    const shouldSuggestActualProfit =
      leg.actualProfit === null ||
      leg.actualProfit === undefined ||
      statusChanged;

    if (shouldSuggestActualProfit) {
      const nextActualProfit = resolveSuggestedActualProfit(leg);

      if (!areNumbersEqual(leg.actualProfit ?? undefined, nextActualProfit)) {
        form.setValue(`legs.${legIndex}.actualProfit`, nextActualProfit);
      }
    }

    previousStatusRef.current = status;
  }, [form, leg, legIndex, strategy]);
}

function resolveSuggestedActualProfit(leg: BatchLeg) {
  const allocation = leg.stakeAllocation;
  const status = leg.status ?? "PENDING";

  if (
    status === "LOST" &&
    (allocation?.real ?? 0) === 0 &&
    (allocation?.bonus ?? 0) === 0 &&
    (allocation?.freebet ?? 0) > 0
  ) {
    return 0;
  }

  return (
    calculateSuggestedActualProfit({
      status,
      profit: leg.profit,
      risk: leg.risk,
    }) ?? 0
  );
}
