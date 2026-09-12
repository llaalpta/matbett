import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import type { BetScenarioResult, CalculatedLegValues } from "./types.js";
import { isCombinedTwoDutchingScenario } from "./scenario-registry.js";
import {
  emptyLegValues,
  applyRawValues,
  calculateBackValues,
  calculateLayValues,
} from "./leg-values.js";
import {
  getLayDenominator,
  getCommissionRate,
  isPositiveFiniteNumber,
} from "./primitives.js";
import {
  buildCombinedTwoLinesOutcomeSummary,
  emptyScenarioOutcomeSummary,
} from "./outcomes.js";

export function calculateCombinedTwoLinesScenario(args: {
  scenarioId: CalculatedBetScenarioId;
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  mainStakeRaw: number;
  mainOdds: number;
  mainCommissionRate: number;
  mainRiskRaw: number;
  mainProfitRaw: number;
  retainedProfitRaw: number;
  hedge1Odds: number;
  hedge1CommissionRate: number;
  hedge1Stake?: number;
  hedge2Odds?: number;
  hedge2Commission: number;
  hedge2Stake?: number;
}): BetScenarioResult {
  const {
    scenarioId,
    main,
    hedge1,
    mainStakeRaw,
    mainOdds,
    mainCommissionRate,
    mainRiskRaw,
    mainProfitRaw,
    retainedProfitRaw,
    hedge1Odds,
    hedge1CommissionRate,
    hedge1Stake,
    hedge2Odds,
    hedge2Commission,
    hedge2Stake,
  } = args;
  const hedge2 = emptyLegValues();

  if (!isPositiveFiniteNumber(hedge2Odds) || hedge2Odds <= 1) {
    return { main, hedge1, hedge2, outcomes: emptyScenarioOutcomeSummary() };
  }

  const hedge2CommissionRate = getCommissionRate(hedge2Commission);

  if (
    !Number.isFinite(hedge2CommissionRate) ||
    hedge2CommissionRate <= 0 ||
    !Number.isFinite(mainCommissionRate) ||
    mainCommissionRate <= 0
  ) {
    return { main, hedge1, hedge2, outcomes: emptyScenarioOutcomeSummary() };
  }

  const suggestedStakes = calculateCombinedTwoLinesStakes({
    scenarioId,
    mainStake: mainStakeRaw,
    mainOdds,
    mainCommissionRate,
    retainedProfit: retainedProfitRaw,
    hedge1Odds,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2CommissionRate,
  });

  if (
    !Number.isFinite(suggestedStakes.hedge1Stake) ||
    suggestedStakes.hedge1Stake < 0 ||
    !Number.isFinite(suggestedStakes.hedge2Stake) ||
    suggestedStakes.hedge2Stake < 0
  ) {
    return { main, hedge1, hedge2, outcomes: emptyScenarioOutcomeSummary() };
  }

  const effectiveHedge1Stake =
    isPositiveFiniteNumber(hedge1Stake) && hedge1Stake > 0
      ? hedge1Stake
      : suggestedStakes.hedge1Stake;
  const effectiveHedge2Stake =
    isPositiveFiniteNumber(hedge2Stake) && hedge2Stake > 0
      ? hedge2Stake
      : suggestedStakes.hedge2Stake;
  const hedge1Raw = isCombinedTwoDutchingScenario(scenarioId)
    ? calculateBackValues(
        effectiveHedge1Stake,
        hedge1Odds,
        hedge1CommissionRate,
      )
    : calculateLayValues(
        effectiveHedge1Stake,
        hedge1Odds,
        hedge1CommissionRate,
      );
  const hedge2Raw = isCombinedTwoDutchingScenario(scenarioId)
    ? calculateBackValues(
        effectiveHedge2Stake,
        hedge2Odds,
        hedge2CommissionRate,
      )
    : calculateLayValues(
        effectiveHedge2Stake,
        hedge2Odds,
        hedge2CommissionRate,
      );

  applyRawValues(hedge1, hedge1Raw);
  applyRawValues(hedge2, hedge2Raw);

  const outcomes = buildCombinedTwoLinesOutcomeSummary({
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw: hedge1Raw.risk,
    hedge1ProfitRaw: hedge1Raw.profit,
    hedge2RiskRaw: hedge2Raw.risk,
    hedge2ProfitRaw: hedge2Raw.profit,
    retainedProfitRaw,
  });

  return {
    main,
    hedge1,
    hedge2,
    outcomes,
    rawSuggestedHedgeStake: suggestedStakes.hedge1Stake,
    rawSuggestedHedge2Stake: suggestedStakes.hedge2Stake,
  };
}

function calculateCombinedTwoLinesStakes(args: {
  scenarioId: CalculatedBetScenarioId;
  mainStake: number;
  mainOdds: number;
  mainCommissionRate: number;
  retainedProfit: number;
  hedge1Odds: number;
  hedge1CommissionRate: number;
  hedge2Odds: number;
  hedge2CommissionRate: number;
}): { hedge1Stake: number; hedge2Stake: number } {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommissionRate,
    retainedProfit,
    hedge1Odds,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2CommissionRate,
  } = args;

  switch (scenarioId) {
    case "COMBINED_2_DUTCHING_STANDARD_NO_PROMO": {
      const hedge1Stake =
        (mainStake * (mainOdds * mainCommissionRate)) /
        (hedge1Odds * hedge1CommissionRate +
          (hedge1Odds * hedge1CommissionRate) /
            (hedge2Odds * hedge2CommissionRate - 1));

      return {
        hedge1Stake,
        hedge2Stake:
          (hedge1Stake * (hedge1Odds * hedge1CommissionRate)) /
          (hedge2Odds * hedge2CommissionRate - 1),
      };
    }
    case "COMBINED_2_DUTCHING_STANDARD_USE_FREEBET": {
      const hedge2Stake =
        ((mainOdds * mainCommissionRate - 1) * mainStake) /
        (hedge2Odds * hedge2CommissionRate);

      return {
        hedge1Stake:
          ((mainOdds * mainCommissionRate - 1) * mainStake - hedge2Stake) /
          (hedge1Odds * hedge1CommissionRate),
        hedge2Stake,
      };
    }
    case "COMBINED_2_DUTCHING_STANDARD_GENERATE_FREEBET": {
      const hedge2Stake =
        (mainOdds * mainCommissionRate * mainStake - retainedProfit) /
        (hedge2Odds * hedge2CommissionRate);

      return {
        hedge1Stake:
          (mainOdds * mainCommissionRate * mainStake -
            retainedProfit -
            hedge2Stake) /
          (hedge1Odds * hedge1CommissionRate),
        hedge2Stake,
      };
    }
    case "COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO": {
      const hedge2Stake =
        (mainStake * mainOdds) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          hedge2CommissionRate *
          (hedge2Stake / getLayDenominator(hedge1Odds, hedge1CommissionRate)),
        hedge2Stake,
      };
    }
    case "COMBINED_2_MATCHED_BETTING_STANDARD_USE_FREEBET": {
      const hedge2Stake =
        ((mainOdds - 1) * mainStake) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          ((mainOdds - 1) * mainStake - (hedge2Odds - 1) * hedge2Stake) /
          getLayDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake,
      };
    }
    case "COMBINED_2_MATCHED_BETTING_STANDARD_GENERATE_FREEBET": {
      const hedge2Stake =
        (mainStake * mainOdds - retainedProfit) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          (mainStake * mainOdds -
            (hedge2Odds - 1) * hedge2Stake -
            retainedProfit) /
          getLayDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake,
      };
    }
    default:
      return {
        hedge1Stake: 0,
        hedge2Stake: 0,
      };
  }
}
