import type {
  BetBatchTotalsCalculationLeg,
  ScenarioOutcomeSummary,
} from "./types.js";
import { roundToCents } from "./primitives.js";

export function calculateBetBatchTotals(args: {
  legs: readonly BetBatchTotalsCalculationLeg[];
  scenarioOutcomeSummary: ScenarioOutcomeSummary | undefined;
}): { profit: number; risk: number; yield: number } {
  const { legs, scenarioOutcomeSummary } = args;
  const profit = scenarioOutcomeSummary
    ? scenarioOutcomeSummary.totals.guaranteedBalance
    : roundToCents(legs.reduce((sum, leg) => sum + (leg.profit ?? 0), 0));
  const risk = scenarioOutcomeSummary
    ? scenarioOutcomeSummary.totals.risk
    : roundToCents(legs.reduce((sum, leg) => sum + (leg.risk ?? 0), 0));
  const yieldValue = scenarioOutcomeSummary
    ? scenarioOutcomeSummary.totals.yield
    : risk === 0
      ? 0
      : roundToCents((profit / Math.abs(risk)) * 100);

  return {
    profit,
    risk,
    yield: yieldValue,
  };
}
