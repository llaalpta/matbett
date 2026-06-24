import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import type { BetScenarioResult, CalculatedLegValues } from "./types.js";
import {
  emptyLegValues,
  applyRawValues,
  calculateBackValues,
} from "./leg-values.js";
import {
  getBackDenominator,
  isPositiveFiniteNumber,
  getCommissionRate,
} from "./primitives.js";
import {
  buildThreeLegDutchingOutcomeSummary,
  emptyScenarioOutcomeSummary,
} from "./outcomes.js";

export function calculateDutchingThreeOptionsScenario(args: {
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

  const suggestedStakes = calculateDutchingThreeOptionsStakes({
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
  const hedge1Raw = calculateBackValues(
    effectiveHedge1Stake,
    hedge1Odds,
    hedge1CommissionRate,
  );
  const hedge2Raw = calculateBackValues(
    effectiveHedge2Stake,
    hedge2Odds,
    hedge2CommissionRate,
  );

  applyRawValues(hedge1, hedge1Raw);
  applyRawValues(hedge2, hedge2Raw);

  const outcomes = buildThreeLegDutchingOutcomeSummary({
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

export function calculateDutchingTwoOptionsHedgeStake(args: {
  scenarioId: CalculatedBetScenarioId;
  mainStake: number;
  mainOdds: number;
  mainCommissionRate: number;
  mainProfit: number;
  retainedRewardValue: number;
  hedge1Odds: number;
  hedge1CommissionRate: number;
}): number {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommissionRate,
    mainProfit,
    retainedRewardValue,
    hedge1Odds,
    hedge1CommissionRate,
  } = args;

  switch (scenarioId) {
    case "SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO":
    case "SINGLE_DUTCHING_2_OPTIONS_STANDARD_PREPAYMENT":
      return (
        (mainOdds * mainStake * mainCommissionRate) /
        getBackDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_DUTCHING_2_OPTIONS_STANDARD_USE_FREEBET":
      return mainProfit / getBackDenominator(hedge1Odds, hedge1CommissionRate);
    case "SINGLE_DUTCHING_2_OPTIONS_STANDARD_GENERATE_FREEBET":
      return (
        (mainOdds * mainStake * mainCommissionRate - retainedRewardValue) /
        getBackDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_NO_PROMO":
    case "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_PREPAYMENT":
      return mainProfit;
    case "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_USE_FREEBET":
      return mainStake * (mainOdds - 2);
    case "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_NO_PROMO":
    case "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_USE_FREEBET":
    case "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_PREPAYMENT":
      return mainStake / ((hedge1Odds - 1) * hedge1CommissionRate);
    default:
      return 0;
  }
}

function calculateDutchingThreeOptionsStakes(args: {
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
  const mainPayout = mainOdds * mainStake * mainCommissionRate;

  switch (scenarioId) {
    case "SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO":
      return {
        hedge1Stake: mainPayout / hedge1Odds,
        hedge2Stake: mainPayout / hedge2Odds,
      };
    case "SINGLE_DUTCHING_3_OPTIONS_STANDARD_USE_FREEBET":
      return {
        hedge1Stake:
          ((mainOdds - 1) * mainStake) /
          mainCommissionRate /
          hedge1CommissionRate /
          hedge1Odds,
        hedge2Stake:
          ((mainOdds - 1) * mainStake) /
          mainCommissionRate /
          hedge2CommissionRate /
          hedge2Odds,
      };
    case "SINGLE_DUTCHING_3_OPTIONS_STANDARD_GENERATE_FREEBET":
      return {
        hedge1Stake:
          (mainPayout - retainedProfit) /
          getBackDenominator(hedge1Odds, hedge1CommissionRate),
        hedge2Stake:
          (mainPayout - retainedProfit) /
          getBackDenominator(hedge2Odds, hedge2CommissionRate),
      };
    case "SINGLE_DUTCHING_3_OPTIONS_UNDERLAY_NO_PROMO": {
      const hedge1Denominator = getBackDenominator(
        hedge1Odds,
        hedge1CommissionRate,
      );
      const hedge2Denominator = getBackDenominator(
        hedge2Odds,
        hedge2CommissionRate,
      );
      const hedge2Stake =
        (mainStake * (mainOdds - 1)) /
        (1 + hedge2Denominator / hedge1Denominator);

      return {
        hedge1Stake: (hedge2Stake * hedge2Denominator) / hedge1Denominator,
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
