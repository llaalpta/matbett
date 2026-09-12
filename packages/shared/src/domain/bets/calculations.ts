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
} from "./calculation-engine/types.js";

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
} from "./calculation-engine/scenario-registry.js";
export type { CalculatedBetScenarioId } from "./calculation-engine/scenario-registry.js";

export {
  calculateYield,
  roundToCents,
  roundToDecimals,
} from "./calculation-engine/primitives.js";
export {
  calculateStandaloneLegValues,
  emptyLegValues,
} from "./calculation-engine/leg-values.js";
export { calculateSuggestedSingleMatchedHedgeStake } from "./calculation-engine/single-matched.js";
export { calculateBetBatchTotals } from "./calculation-engine/totals.js";
export {
  calculateBetScenario,
  calculateSingleMatchedBettingScenario,
} from "./calculation-engine/engine.js";
