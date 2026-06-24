export type {
  BetBatchTotalsCalculationLeg,
  BetScenarioInput,
  BetScenarioResult,
  CalculatedLegValues,
  ScenarioOutcomeRow,
  ScenarioOutcomeSummary,
  SingleMatchedBettingScenarioInput,
  SingleMatchedBettingScenarioResult,
  StandaloneLegCalculationInput,
} from "./calculation-engine/types";

export {
  calculatedBetScenarioIds,
  hasValidRewardInputs,
  isCombinedThreeDutchingScenario,
  isCombinedThreeLinesScenario,
  isCombinedTwoDutchingScenario,
  isCombinedTwoLinesScenario,
  isCalculatedBetScenario,
  isDutchingThreeOptionsScenario,
  isDutchingTwoOptionsScenario,
  isGenerateFreebetScenario,
  isPrepaymentScenario,
  isUnmatchedScenario,
  isUseFreebetScenario,
  shouldUseFourthLeg,
  shouldUseThirdLeg,
} from "./calculation-engine/scenario-registry";
export type { CalculatedBetScenarioId } from "./calculation-engine/scenario-registry";

export {
  calculateYield,
  roundToCents,
  roundToDecimals,
} from "./calculation-engine/primitives";
export {
  calculateStandaloneLegValues,
  emptyLegValues,
} from "./calculation-engine/leg-values";
export { calculateSuggestedSingleMatchedHedgeStake } from "./calculation-engine/single-matched";
export { calculateBetBatchTotals } from "./calculation-engine/totals";
export {
  calculateBetScenario,
  calculateSingleMatchedBettingScenario,
} from "./calculation-engine/engine";
