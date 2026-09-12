import type { ScenarioId } from "../../../schemas/bet-scenarios.js";

export const calculatedBetScenarioIds = [
  "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO",
  "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_STANDARD_PREPAYMENT",
  "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_PREPAYMENT",
  "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_GENERATE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_USE_FREEBET",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_GENERATE_FREEBET",
  "SINGLE_DUTCHING_3_OPTIONS_UNDERLAY_NO_PROMO",
  "COMBINED_2_DUTCHING_STANDARD_NO_PROMO",
  "COMBINED_2_DUTCHING_STANDARD_USE_FREEBET",
  "COMBINED_2_DUTCHING_STANDARD_GENERATE_FREEBET",
  "COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO",
  "COMBINED_2_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "COMBINED_2_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
  "COMBINED_3_MATCHED_BETTING_STANDARD_NO_PROMO",
  "COMBINED_3_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "COMBINED_3_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
  "COMBINED_3_DUTCHING_STANDARD_NO_PROMO",
  "COMBINED_3_DUTCHING_STANDARD_USE_FREEBET",
  "COMBINED_3_DUTCHING_STANDARD_GENERATE_FREEBET",
] as const satisfies readonly ScenarioId[];

export type CalculatedBetScenarioId = (typeof calculatedBetScenarioIds)[number];

const calculatedBetScenarioIdSet = new Set<string>(calculatedBetScenarioIds);

export function isCalculatedBetScenario(
  scenarioId?: string,
): scenarioId is CalculatedBetScenarioId {
  return Boolean(scenarioId && calculatedBetScenarioIdSet.has(scenarioId));
}
export function isUseFreebetScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.includes("_USE_FREEBET");
}

export function isGenerateFreebetScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.includes("_GENERATE_FREEBET");
}

export function isUnmatchedScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.endsWith("_UNMATCHED");
}

export function isPrepaymentScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.endsWith("_PREPAYMENT");
}

export function isDutchingTwoOptionsScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("SINGLE_DUTCHING_2_OPTIONS_");
}

export function isDutchingThreeOptionsScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("SINGLE_DUTCHING_3_OPTIONS_");
}

export function isCombinedTwoLinesScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_2_");
}

export function isCombinedTwoDutchingScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_2_DUTCHING_");
}

export function isCombinedThreeLinesScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_3_");
}

export function isCombinedThreeDutchingScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_3_DUTCHING_");
}

export function shouldUseThirdLeg(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return (
    isUnmatchedScenario(scenarioId) ||
    isPrepaymentScenario(scenarioId) ||
    isDutchingThreeOptionsScenario(scenarioId) ||
    isCombinedTwoLinesScenario(scenarioId) ||
    isCombinedThreeLinesScenario(scenarioId)
  );
}

export function shouldUseFourthLeg(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return isCombinedThreeLinesScenario(scenarioId);
}

export function hasValidRewardInputs(args: {
  scenarioId: CalculatedBetScenarioId;
  rewardValue?: number;
  retentionRate?: number;
}): boolean {
  const { scenarioId, rewardValue, retentionRate } = args;

  return (
    !isGenerateFreebetScenario(scenarioId) ||
    (isPositiveFiniteNumber(rewardValue) &&
      typeof retentionRate === "number" &&
      retentionRate >= 0 &&
      retentionRate <= 100)
  );
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
