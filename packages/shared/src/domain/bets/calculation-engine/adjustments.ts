import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import type { BetScenarioResult, CalculatedLegValues } from "./types.js";
import {
  emptyLegValues,
  type RawLegValues,
  applyRawValues,
  calculateBackValues,
  calculateLayValues,
} from "./leg-values.js";
import {
  getBackDenominator,
  getCommissionRate,
  getLayDenominator,
  isNonNegativeFiniteNumber,
  isPositiveFiniteNumber,
  roundToCents,
} from "./primitives.js";
import {
  buildThreeLegPrepaymentOutcomeSummary,
  buildThreeLegUnmatchedOutcomeSummary,
  emptyScenarioOutcomeSummary,
} from "./outcomes.js";

export function calculateUnmatchedScenario(args: {
  scenarioId: CalculatedBetScenarioId;
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  mainOdds: number;
  retainedProfitRaw: number;
  hedge1OriginalStake: number;
  hedge1Odds: number;
  hedge1Commission: number;
  hedge1CommissionRate: number;
  hedge2Odds?: number;
  hedge2Commission: number;
  unmatchedMatchedStake?: number;
  unmatchedCancelledStake?: number;
}): BetScenarioResult {
  const hedge2 = emptyLegValues();
  const {
    scenarioId,
    main,
    hedge1,
    mainRiskRaw,
    mainProfitRaw,
    mainOdds,
    retainedProfitRaw,
    hedge1OriginalStake,
    hedge1Odds,
    hedge1Commission,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2Commission,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
  } = args;

  if (
    !isPositiveFiniteNumber(hedge2Odds) ||
    hedge2Odds <= 1 ||
    !isNonNegativeFiniteNumber(unmatchedMatchedStake) ||
    !isNonNegativeFiniteNumber(unmatchedCancelledStake)
  ) {
    return {
      main,
      hedge1,
      hedge2,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  const matchedStake = unmatchedMatchedStake;
  const cancelledStake = unmatchedCancelledStake;
  const activeHedge1Stake = hedge1OriginalStake - cancelledStake;
  const originalHedge1 = { ...hedge1 };

  if (
    activeHedge1Stake < 0 ||
    matchedStake < 0 ||
    roundToCents(matchedStake + cancelledStake) !==
      roundToCents(hedge1OriginalStake)
  ) {
    return {
      main,
      hedge1,
      hedge2,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  const hedge1RiskRaw = -((hedge1Odds - 1) * activeHedge1Stake);
  const hedge1ProfitRaw = activeHedge1Stake * hedge1CommissionRate;
  const hedge2CommissionRate = getCommissionRate(hedge2Commission);
  const hedge2StakeRaw = calculateUnmatchedHedge2Stake({
    scenarioId,
    mainStake: main.stake,
    mainOdds,
    mainProfit: mainProfitRaw,
    retainedProfit: retainedProfitRaw,
    activeHedge1Stake,
    hedge1Odds,
    hedge1Commission,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2CommissionRate,
  });

  if (!Number.isFinite(hedge2StakeRaw) || hedge2StakeRaw < 0) {
    return {
      main,
      hedge1,
      hedge2,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  applyRawValues(hedge1, {
    stake: activeHedge1Stake,
    risk: hedge1RiskRaw,
    profit: hedge1ProfitRaw,
  });
  const hedge2Raw = calculateLayValues(
    hedge2StakeRaw,
    hedge2Odds,
    hedge2CommissionRate,
  );
  applyRawValues(hedge2, hedge2Raw);

  const outcomes = buildThreeLegUnmatchedOutcomeSummary({
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw: hedge2Raw.risk,
    hedge2ProfitRaw: hedge2Raw.profit,
    retainedProfitRaw,
  });

  return {
    main,
    hedge1,
    hedge2,
    outcomes,
    adjustment: {
      type: "UNMATCHED",
      originalStake: roundToCents(hedge1OriginalStake),
      activeStake: hedge1.stake,
      matchedStake: roundToCents(matchedStake),
      cancelledStake: roundToCents(cancelledStake),
      originalProfit: originalHedge1.profit,
      originalRisk: originalHedge1.risk,
      originalYield: originalHedge1.yield,
    },
    rawSuggestedHedgeStake: hedge1OriginalStake,
    rawSuggestedHedge2Stake: hedge2StakeRaw,
  };
}

export function calculatePrepaymentScenario(args: {
  scenarioId: CalculatedBetScenarioId;
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  mainProfitRaw: number;
  hedge1Raw: RawLegValues;
  hedge2Odds?: number;
  hedge2Commission: number;
  hedge2Stake?: number;
  rawSuggestedHedgeStake: number;
}): BetScenarioResult {
  const hedge2 = emptyLegValues();
  const {
    main,
    hedge1,
    mainProfitRaw,
    hedge1Raw,
    hedge2Odds,
    hedge2Commission,
    hedge2Stake,
    rawSuggestedHedgeStake,
  } = args;

  if (!isPositiveFiniteNumber(hedge2Odds) || hedge2Odds <= 1) {
    return { main, hedge1, hedge2, outcomes: emptyScenarioOutcomeSummary() };
  }

  const hedge2CommissionRate = getCommissionRate(hedge2Commission);
  const rawSuggestedHedge2Stake =
    (hedge1Raw.profit - hedge1Raw.risk) /
    getBackDenominator(hedge2Odds, hedge2CommissionRate);
  const effectiveHedge2Stake =
    isPositiveFiniteNumber(hedge2Stake) && hedge2Stake > 0
      ? hedge2Stake
      : rawSuggestedHedge2Stake;

  if (!Number.isFinite(effectiveHedge2Stake) || effectiveHedge2Stake < 0) {
    return { main, hedge1, hedge2, outcomes: emptyScenarioOutcomeSummary() };
  }

  const hedge2Raw = calculateBackValues(
    effectiveHedge2Stake,
    hedge2Odds,
    hedge2CommissionRate,
  );
  applyRawValues(hedge2, hedge2Raw);

  const outcomes = buildThreeLegPrepaymentOutcomeSummary({
    main,
    hedge1,
    hedge2,
    mainProfitRaw,
    hedge1RiskRaw: hedge1Raw.risk,
    hedge1ProfitRaw: hedge1Raw.profit,
    hedge2RiskRaw: hedge2Raw.risk,
    hedge2ProfitRaw: hedge2Raw.profit,
  });

  return {
    main,
    hedge1,
    hedge2,
    outcomes,
    adjustment: {
      type: "PREPAYMENT",
      originalStake: main.stake,
      originalProfit: main.profit,
      originalRisk: main.risk,
      originalYield: main.yield,
    },
    rawSuggestedHedgeStake,
    rawSuggestedHedge2Stake,
  };
}

function calculateUnmatchedHedge2Stake(args: {
  scenarioId: CalculatedBetScenarioId;
  mainStake: number;
  mainOdds: number;
  mainProfit: number;
  retainedProfit: number;
  activeHedge1Stake: number;
  hedge1Odds: number;
  hedge1Commission: number;
  hedge1CommissionRate: number;
  hedge2Odds: number;
  hedge2CommissionRate: number;
}): number {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainProfit,
    retainedProfit,
    activeHedge1Stake,
    hedge1Odds,
    hedge1Commission,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2CommissionRate,
  } = args;

  switch (scenarioId) {
    case "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED":
      return (
        (mainOdds * mainStake -
          hedge1Odds * activeHedge1Stake +
          (hedge1Commission / 100) * activeHedge1Stake) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED":
      return (
        (mainProfit -
          (hedge1Odds - 1) * activeHedge1Stake -
          hedge1CommissionRate * activeHedge1Stake) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED":
      return (
        (mainOdds * mainStake -
          (hedge1Odds - 1) * activeHedge1Stake -
          hedge1CommissionRate * activeHedge1Stake -
          retainedProfit) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate)
      );
    default:
      return 0;
  }
}
