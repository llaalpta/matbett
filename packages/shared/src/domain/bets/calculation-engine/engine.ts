import type {
  BetScenarioInput,
  BetScenarioResult,
  SingleMatchedBettingScenarioInput,
  SingleMatchedBettingScenarioResult,
} from "./types.js";
import { calculateCombinedThreeLinesScenario } from "./combined-three.js";
import { calculateCombinedTwoLinesScenario } from "./combined-two.js";
import { calculateDutchingThreeOptionsScenario } from "./dutching.js";
import {
  calculatePrepaymentScenario,
  calculateUnmatchedScenario,
} from "./adjustments.js";
import {
  emptyLegValues,
  calculateHedge1Values,
  applyRawValues,
} from "./leg-values.js";
import {
  calculateYield,
  getCommissionRate,
  isPositiveFiniteNumber,
  roundToCents,
} from "./primitives.js";
import { calculateSuggestedSingleMatchedHedgeStake } from "./single-matched.js";
import {
  buildTwoLegOutcomeSummary,
  emptyScenarioOutcomeSummary,
} from "./outcomes.js";
import {
  hasValidRewardInputs,
  isCombinedThreeLinesScenario,
  isCombinedTwoLinesScenario,
  isDutchingThreeOptionsScenario,
  isDutchingTwoOptionsScenario,
  isGenerateFreebetScenario,
  isPrepaymentScenario,
  isUnmatchedScenario,
  isUseFreebetScenario,
  shouldUseFourthLeg,
  shouldUseThirdLeg,
} from "./scenario-registry.js";

export function calculateSingleMatchedBettingScenario(
  args: SingleMatchedBettingScenarioInput,
): SingleMatchedBettingScenarioResult {
  return calculateBetScenario(args);
}

export function calculateBetScenario(
  args: BetScenarioInput,
): BetScenarioResult {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommission = 0,
    hedge1Odds,
    hedge1Commission = 2,
    hedge1Stake,
    hedge2Odds,
    hedge2Commission,
    hedge2Stake,
    hedge3Odds,
    hedge3Commission,
    hedge3Stake,
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    rewardValue,
    retentionRate,
  } = args;
  const main = emptyLegValues();
  const hedge1 = emptyLegValues();
  const hedge2 = shouldUseThirdLeg(scenarioId) ? emptyLegValues() : undefined;
  const hedge3 = shouldUseFourthLeg(scenarioId) ? emptyLegValues() : undefined;
  const emptyResult = {
    main,
    hedge1,
    hedge2,
    hedge3,
    outcomes: emptyScenarioOutcomeSummary(),
  };
  const hasValidMainInputs =
    isPositiveFiniteNumber(mainStake) && isPositiveFiniteNumber(mainOdds);

  if (!hasValidMainInputs) {
    return emptyResult;
  }

  const mainStakeRaw = mainStake;
  const mainCommissionRate = getCommissionRate(mainCommission);
  const hedge1CommissionRate = getCommissionRate(hedge1Commission);
  const mainRiskRaw = isUseFreebetScenario(scenarioId) ? 0 : -mainStakeRaw;
  const mainProfitRaw = (mainOdds - 1) * mainStakeRaw * mainCommissionRate;
  const retainedProfitRaw = isGenerateFreebetScenario(scenarioId)
    ? roundToCents(((retentionRate ?? 0) / 100) * (rewardValue ?? 0))
    : 0;

  main.stake = roundToCents(mainStakeRaw);
  main.risk = roundToCents(mainRiskRaw);
  main.profit = roundToCents(mainProfitRaw);
  main.yield = calculateYield(main.profit, main.risk);

  if (
    !isPositiveFiniteNumber(hedge1Odds) ||
    hedge1Odds <= 1 ||
    !Number.isFinite(hedge1CommissionRate) ||
    hedge1CommissionRate <= 0 ||
    !hasValidRewardInputs({ scenarioId, rewardValue, retentionRate })
  ) {
    return emptyResult;
  }

  if (isDutchingThreeOptionsScenario(scenarioId)) {
    const dutchingThreeRetainedProfitRaw = isGenerateFreebetScenario(scenarioId)
      ? roundToCents(
          ((retentionRate ?? 0) / 100) *
            (rewardValue ?? 0) *
            mainCommissionRate,
        )
      : 0;

    return calculateDutchingThreeOptionsScenario({
      scenarioId,
      main,
      hedge1,
      mainStakeRaw,
      mainOdds,
      mainCommissionRate,
      mainRiskRaw,
      mainProfitRaw,
      retainedProfitRaw: dutchingThreeRetainedProfitRaw,
      hedge1Odds,
      hedge1CommissionRate,
      hedge1Stake,
      hedge2Odds,
      hedge2Commission: hedge2Commission ?? hedge1Commission,
      hedge2Stake,
    });
  }

  if (isCombinedTwoLinesScenario(scenarioId)) {
    return calculateCombinedTwoLinesScenario({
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
      hedge2Commission: hedge2Commission ?? hedge1Commission,
      hedge2Stake,
    });
  }

  if (isCombinedThreeLinesScenario(scenarioId)) {
    return calculateCombinedThreeLinesScenario({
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
      hedge2Commission: hedge2Commission ?? hedge1Commission,
      hedge2Stake,
      hedge3Odds,
      hedge3Commission: hedge3Commission ?? hedge1Commission,
      hedge3Stake,
    });
  }

  const rawSuggestedHedgeStake = calculateSuggestedSingleMatchedHedgeStake({
    scenarioId,
    mainStake,
    mainOdds,
    mainCommissionRate,
    mainProfit: mainProfitRaw,
    rewardValue,
    retentionRate,
    hedge1Odds,
    hedge1CommissionRate,
  });
  const hedgeStake =
    isPositiveFiniteNumber(hedge1Stake) && hedge1Stake > 0
      ? hedge1Stake
      : rawSuggestedHedgeStake;

  if (!Number.isFinite(hedgeStake) || hedgeStake < 0) {
    return emptyResult;
  }

  const hedge1Raw = calculateHedge1Values({
    scenarioId,
    stake: hedgeStake,
    odds: hedge1Odds,
    commissionRate: hedge1CommissionRate,
  });
  applyRawValues(hedge1, hedge1Raw);

  if (isUnmatchedScenario(scenarioId)) {
    return calculateUnmatchedScenario({
      scenarioId,
      main,
      hedge1,
      mainRiskRaw,
      mainProfitRaw,
      mainOdds,
      retainedProfitRaw,
      hedge1OriginalStake: hedgeStake,
      hedge1Odds,
      hedge1Commission,
      hedge1CommissionRate,
      hedge2Odds,
      hedge2Commission: hedge2Commission ?? hedge1Commission,
      unmatchedMatchedStake,
      unmatchedCancelledStake,
    });
  }

  if (isPrepaymentScenario(scenarioId)) {
    return calculatePrepaymentScenario({
      scenarioId,
      main,
      hedge1,
      mainProfitRaw,
      hedge1Raw,
      hedge2Odds,
      hedge2Commission: hedge2Commission ?? 0,
      hedge2Stake,
      rawSuggestedHedgeStake,
    });
  }

  const outcomes = buildTwoLegOutcomeSummary({
    main,
    hedge1,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw: hedge1Raw.risk,
    hedge1ProfitRaw: hedge1Raw.profit,
    retainedProfitRaw,
    hedge1WinsLabel: isDutchingTwoOptionsScenario(scenarioId)
      ? "Gana la segunda apuesta"
      : "Gana la cobertura",
  });

  return { main, hedge1, outcomes, rawSuggestedHedgeStake };
}
