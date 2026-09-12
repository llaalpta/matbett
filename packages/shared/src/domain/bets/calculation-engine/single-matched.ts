import type { CalculatedBetScenarioId } from "./scenario-registry.js";
import { isDutchingTwoOptionsScenario } from "./scenario-registry.js";
import { calculateDutchingTwoOptionsHedgeStake } from "./dutching.js";
import { getLayDenominator } from "./primitives.js";

export function calculateSuggestedSingleMatchedHedgeStake(args: {
  scenarioId: CalculatedBetScenarioId;
  mainStake: number;
  mainOdds: number;
  mainCommissionRate?: number;
  mainProfit: number;
  rewardValue?: number;
  retentionRate?: number;
  hedge1Odds: number;
  hedge1CommissionRate: number;
}): number {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommissionRate = 1,
    mainProfit,
    rewardValue = 0,
    retentionRate = 0,
    hedge1Odds,
    hedge1CommissionRate,
  } = args;
  const retainedRewardValue = (retentionRate / 100) * rewardValue;

  if (isDutchingTwoOptionsScenario(scenarioId)) {
    return calculateDutchingTwoOptionsHedgeStake({
      scenarioId,
      mainStake,
      mainOdds,
      mainCommissionRate,
      mainProfit,
      retainedRewardValue,
      hedge1Odds,
      hedge1CommissionRate,
    });
  }

  switch (scenarioId) {
    case "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO":
    case "SINGLE_MATCHED_BETTING_STANDARD_PREPAYMENT":
    case "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED":
      return (
        (mainOdds * mainStake) /
        getLayDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET":
    case "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED":
      return mainProfit / getLayDenominator(hedge1Odds, hedge1CommissionRate);
    case "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET":
    case "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED":
      return (
        (mainOdds * mainStake - retainedRewardValue) /
        getLayDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO":
    case "SINGLE_MATCHED_BETTING_UNDERLAY_PREPAYMENT":
      return mainOdds < hedge1Odds
        ? ((mainOdds - 1) * mainStake) / (hedge1Odds - 1)
        : mainStake / hedge1CommissionRate;
    case "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET":
      return (mainProfit - mainStake) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET":
      return (mainProfit - retainedRewardValue) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO":
    case "SINGLE_MATCHED_BETTING_OVERLAY_PREPAYMENT":
      return mainOdds < hedge1Odds
        ? mainStake / hedge1CommissionRate
        : ((mainOdds - 1) * mainStake) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET":
    case "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET":
      return mainProfit / (hedge1Odds - 1);
  }

  return 0;
}
