import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import {
  isDutchingThreeOptionsScenario,
  isDutchingTwoOptionsScenario,
} from "./scenario-registry.js";
import type {
  CalculatedLegValues,
  StandaloneLegCalculationInput,
} from "./types.js";
import {
  calculateYield,
  getCommissionRate,
  isPositiveFiniteNumber,
  roundToCents,
} from "./primitives.js";

export function emptyLegValues(): CalculatedLegValues {
  return {
    stake: 0,
    profit: 0,
    risk: 0,
    yield: 0,
  };
}

export function calculateStandaloneLegValues(
  leg: StandaloneLegCalculationInput,
): CalculatedLegValues {
  const stake = isPositiveFiniteNumber(leg.stake) ? leg.stake : 0;
  const odds = isPositiveFiniteNumber(leg.odds) ? leg.odds : 0;
  const commission = isPositiveFiniteNumber(leg.commission)
    ? leg.commission
    : 0;
  const risk = stake > 0 ? -stake : 0;
  const profit =
    stake > 0 && odds > 0
      ? roundToCents((odds - 1) * stake * getCommissionRate(commission))
      : 0;

  return {
    stake,
    profit,
    risk,
    yield: calculateYield(profit, risk),
  };
}

export type RawLegValues = {
  stake: number;
  profit: number;
  risk: number;
};

export function calculateHedge1Values(args: {
  scenarioId: CalculatedBetScenarioId;
  stake: number;
  odds: number;
  commissionRate: number;
}): RawLegValues {
  const { scenarioId, stake, odds, commissionRate } = args;

  if (
    isDutchingTwoOptionsScenario(scenarioId) ||
    isDutchingThreeOptionsScenario(scenarioId)
  ) {
    return calculateBackValues(stake, odds, commissionRate);
  }

  return calculateLayValues(stake, odds, commissionRate);
}

export function calculateLayValues(
  stake: number,
  odds: number,
  commissionRate: number,
): RawLegValues {
  return {
    stake,
    risk: -((odds - 1) * stake),
    profit: stake * commissionRate,
  };
}

export function calculateBackValues(
  stake: number,
  odds: number,
  commissionRate: number,
): RawLegValues {
  return {
    stake,
    risk: -stake,
    profit: (odds - 1) * stake * commissionRate,
  };
}

export function applyRawValues(
  target: CalculatedLegValues,
  values: RawLegValues,
) {
  target.stake = roundToCents(values.stake);
  target.risk = roundToCents(values.risk);
  target.profit = roundToCents(values.profit);
  target.yield = calculateYield(target.profit, target.risk);
}
