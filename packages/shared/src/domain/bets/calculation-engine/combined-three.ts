import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import type { BetScenarioResult, CalculatedLegValues } from "./types.js";
import { isCombinedThreeDutchingScenario } from "./scenario-registry.js";
import {
  applyRawValues,
  calculateBackValues,
  calculateLayValues,
  emptyLegValues,
} from "./leg-values.js";
import {
  getCommissionRate,
  getLayDenominator,
  isPositiveFiniteNumber,
} from "./primitives.js";
import {
  buildCombinedThreeLinesOutcomeSummary,
  emptyScenarioOutcomeSummary,
} from "./outcomes.js";

export function calculateCombinedThreeLinesScenario(args: {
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
  hedge3Odds?: number;
  hedge3Commission: number;
  hedge3Stake?: number;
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
    hedge3Odds,
    hedge3Commission,
    hedge3Stake,
  } = args;
  const hedge2 = emptyLegValues();
  const hedge3 = emptyLegValues();

  if (
    !isPositiveFiniteNumber(hedge2Odds) ||
    hedge2Odds <= 1 ||
    !isPositiveFiniteNumber(hedge3Odds) ||
    hedge3Odds <= 1
  ) {
    return {
      main,
      hedge1,
      hedge2,
      hedge3,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  const hedge2CommissionRate = getCommissionRate(hedge2Commission);
  const hedge3CommissionRate = getCommissionRate(hedge3Commission);

  if (
    !Number.isFinite(hedge2CommissionRate) ||
    hedge2CommissionRate <= 0 ||
    !Number.isFinite(hedge3CommissionRate) ||
    hedge3CommissionRate <= 0 ||
    !Number.isFinite(mainCommissionRate) ||
    mainCommissionRate <= 0
  ) {
    return {
      main,
      hedge1,
      hedge2,
      hedge3,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  const suggestedStakes = calculateCombinedThreeLinesStakes({
    scenarioId,
    mainStake: mainStakeRaw,
    mainOdds,
    mainCommissionRate,
    retainedProfit: retainedProfitRaw,
    hedge1Odds,
    hedge1CommissionRate,
    hedge2Odds,
    hedge2CommissionRate,
    hedge3Odds,
    hedge3CommissionRate,
  });

  if (
    !Number.isFinite(suggestedStakes.hedge1Stake) ||
    suggestedStakes.hedge1Stake < 0 ||
    !Number.isFinite(suggestedStakes.hedge2Stake) ||
    suggestedStakes.hedge2Stake < 0 ||
    !Number.isFinite(suggestedStakes.hedge3Stake) ||
    suggestedStakes.hedge3Stake < 0
  ) {
    return {
      main,
      hedge1,
      hedge2,
      hedge3,
      outcomes: emptyScenarioOutcomeSummary(),
    };
  }

  const effectiveHedge1Stake =
    isPositiveFiniteNumber(hedge1Stake) && hedge1Stake > 0
      ? hedge1Stake
      : suggestedStakes.hedge1Stake;
  const effectiveHedge2Stake =
    isPositiveFiniteNumber(hedge2Stake) && hedge2Stake > 0
      ? hedge2Stake
      : suggestedStakes.hedge2Stake;
  const effectiveHedge3Stake =
    isPositiveFiniteNumber(hedge3Stake) && hedge3Stake > 0
      ? hedge3Stake
      : suggestedStakes.hedge3Stake;
  const hedge1Raw = isCombinedThreeDutchingScenario(scenarioId)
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
  const hedge2Raw = isCombinedThreeDutchingScenario(scenarioId)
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
  const hedge3Raw = isCombinedThreeDutchingScenario(scenarioId)
    ? calculateBackValues(
        effectiveHedge3Stake,
        hedge3Odds,
        hedge3CommissionRate,
      )
    : calculateLayValues(
        effectiveHedge3Stake,
        hedge3Odds,
        hedge3CommissionRate,
      );

  applyRawValues(hedge1, hedge1Raw);
  applyRawValues(hedge2, hedge2Raw);
  applyRawValues(hedge3, hedge3Raw);

  const outcomes = buildCombinedThreeLinesOutcomeSummary({
    main,
    hedge1,
    hedge2,
    hedge3,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw: hedge1Raw.risk,
    hedge1ProfitRaw: hedge1Raw.profit,
    hedge2RiskRaw: hedge2Raw.risk,
    hedge2ProfitRaw: hedge2Raw.profit,
    hedge3RiskRaw: hedge3Raw.risk,
    hedge3ProfitRaw: hedge3Raw.profit,
    retainedProfitRaw,
  });

  return {
    main,
    hedge1,
    hedge2,
    hedge3,
    outcomes,
    rawSuggestedHedgeStake: suggestedStakes.hedge1Stake,
    rawSuggestedHedge2Stake: suggestedStakes.hedge2Stake,
    rawSuggestedHedge3Stake: suggestedStakes.hedge3Stake,
  };
}

function calculateCombinedThreeLinesStakes(args: {
  scenarioId: CalculatedBetScenarioId;
  mainStake: number;
  mainOdds: number;
  mainCommissionRate: number;
  retainedProfit: number;
  hedge1Odds: number;
  hedge1CommissionRate: number;
  hedge2Odds: number;
  hedge2CommissionRate: number;
  hedge3Odds: number;
  hedge3CommissionRate: number;
}): { hedge1Stake: number; hedge2Stake: number; hedge3Stake: number } {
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
    hedge3Odds,
    hedge3CommissionRate,
  } = args;

  switch (scenarioId) {
    case "COMBINED_3_MATCHED_BETTING_STANDARD_NO_PROMO": {
      const hedge3Stake =
        (mainStake * mainOdds) /
        getLayDenominator(hedge3Odds, hedge3CommissionRate);
      const hedge2Stake =
        (mainOdds * mainStake - (hedge3Odds - 1) * hedge3Stake) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          (mainOdds * mainStake -
            (hedge3Odds - 1) * hedge3Stake -
            (hedge2Odds - 1) * hedge2Stake) /
          getLayDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake,
        hedge3Stake,
      };
    }
    case "COMBINED_3_MATCHED_BETTING_STANDARD_USE_FREEBET": {
      const hedge3Stake =
        ((mainOdds - 1) * mainStake) /
        getLayDenominator(hedge3Odds, hedge3CommissionRate);
      const hedge2Stake =
        ((mainOdds - 1) * mainStake - (hedge3Odds - 1) * hedge3Stake) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          ((mainOdds - 1) * mainStake -
            (hedge3Odds - 1) * hedge3Stake -
            (hedge2Odds - 1) * hedge2Stake) /
          getLayDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake,
        hedge3Stake,
      };
    }
    case "COMBINED_3_MATCHED_BETTING_STANDARD_GENERATE_FREEBET": {
      const hedge3Stake =
        (mainStake * mainOdds - retainedProfit) /
        getLayDenominator(hedge3Odds, hedge3CommissionRate);
      const hedge2Stake =
        (mainStake * mainOdds -
          (hedge3Odds - 1) * hedge3Stake -
          retainedProfit) /
        getLayDenominator(hedge2Odds, hedge2CommissionRate);

      return {
        hedge1Stake:
          (mainStake * mainOdds -
            (hedge2Odds - 1) * hedge2Stake -
            (hedge3Odds - 1) * hedge3Stake -
            retainedProfit) /
          getLayDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake,
        hedge3Stake,
      };
    }
    case "COMBINED_3_DUTCHING_STANDARD_NO_PROMO": {
      const hedge1Stake =
        (mainStake *
          (mainOdds * mainCommissionRate -
            (mainOdds * mainCommissionRate) /
              (hedge3Odds * hedge3CommissionRate))) /
        (hedge1Odds * hedge1CommissionRate +
          (hedge1Odds * hedge1CommissionRate) /
            (hedge2Odds * hedge2CommissionRate - 1));

      return {
        hedge1Stake,
        hedge2Stake:
          (hedge1Stake * (hedge1Odds * hedge1CommissionRate)) /
          (hedge2Odds * hedge2CommissionRate - 1),
        hedge3Stake:
          (mainStake * (mainOdds * mainCommissionRate)) /
          (hedge3Odds * hedge3CommissionRate),
      };
    }
    case "COMBINED_3_DUTCHING_STANDARD_USE_FREEBET": {
      const hedge3Stake =
        ((mainOdds * mainCommissionRate - 1) * mainStake) /
        (hedge3Odds * hedge3CommissionRate);
      const hedge2Stake =
        ((mainOdds * mainCommissionRate - 1) * mainStake - hedge3Stake) /
        (hedge2Odds * hedge2CommissionRate);

      return {
        hedge1Stake:
          ((mainOdds * mainCommissionRate - 1) * mainStake -
            hedge3Stake -
            hedge2Stake) /
          (hedge1Odds * hedge1CommissionRate),
        hedge2Stake,
        hedge3Stake,
      };
    }
    case "COMBINED_3_DUTCHING_STANDARD_GENERATE_FREEBET": {
      const hedge3Stake =
        (mainOdds * mainCommissionRate * mainStake - retainedProfit) /
        (hedge3Odds * hedge3CommissionRate);
      const hedge2Stake =
        (mainOdds * mainCommissionRate * mainStake -
          retainedProfit -
          hedge3Stake) /
        (hedge2Odds * hedge2CommissionRate);

      return {
        hedge1Stake:
          (mainOdds * mainCommissionRate * mainStake -
            retainedProfit -
            hedge3Stake -
            hedge2Stake) /
          (hedge1Odds * hedge1CommissionRate),
        hedge2Stake,
        hedge3Stake,
      };
    }
    default:
      return {
        hedge1Stake: 0,
        hedge2Stake: 0,
        hedge3Stake: 0,
      };
  }
}
