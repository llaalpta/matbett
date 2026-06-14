import type { ScenarioId } from "../../schemas/bet-scenarios";

export type CalculatedLegValues = {
  stake: number;
  profit: number;
  risk: number;
  yield: number;
};

export type ScenarioOutcomeSummary = {
  mainWins: {
    mainProfit: number;
    hedge1Risk: number;
    balance: number;
    yield: number;
  };
  hedge1Wins: {
    mainRisk: number;
    hedge1Profit: number;
    balance: number;
    yield: number;
  };
  totals: {
    mainStake: number;
    hedge1Stake: number;
    turnover: number;
    risk: number;
    guaranteedBalance: number;
    totalGain: number;
    yield: number;
  };
};

export type SingleMatchedBettingScenarioResult = {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  outcomes: ScenarioOutcomeSummary;
  rawSuggestedHedgeStake?: number;
};

export type SingleMatchedBettingScenarioInput = {
  scenarioId: SingleMatchedBettingCalculatedScenarioId;
  mainStake?: number;
  mainOdds?: number;
  mainCommission?: number;
  hedge1Odds?: number;
  hedge1Commission?: number;
  hedge1Stake?: number;
  rewardValue?: number;
  retentionRate?: number;
};

export type BetBatchTotalsCalculationLeg = {
  profit?: number;
  risk?: number;
};

export type StandaloneLegCalculationInput = {
  stake?: number;
  odds?: number;
  commission?: number;
};

export const singleMatchedBettingCalculatedScenarioIds = [
  "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO",
  "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET",
] as const satisfies readonly ScenarioId[];

export type SingleMatchedBettingCalculatedScenarioId =
  (typeof singleMatchedBettingCalculatedScenarioIds)[number];

const singleMatchedBettingCalculatedScenarioIdSet = new Set<string>(
  singleMatchedBettingCalculatedScenarioIds,
);

export function isSingleMatchedBettingCalculatedScenario(
  scenarioId?: string,
): scenarioId is SingleMatchedBettingCalculatedScenarioId {
  return Boolean(
    scenarioId && singleMatchedBettingCalculatedScenarioIdSet.has(scenarioId),
  );
}

export function roundToDecimals(value: number, fractionDigits = 2): number {
  const multiplier = 10 ** fractionDigits;
  const epsilon = Math.sign(value) * 1e-10;
  return Math.round((value + epsilon) * multiplier) / multiplier;
}

export function roundToCents(value: number): number {
  return roundToDecimals(value, 2);
}

export function calculateYield(profit: number, risk: number): number {
  if (risk === 0) {
    return 0;
  }

  return roundToCents((profit / Math.abs(risk)) * 100);
}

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
      ? roundToCents((odds - 1) * stake * (1 - commission / 100))
      : 0;

  return {
    stake,
    profit,
    risk,
    yield: calculateYield(profit, risk),
  };
}

export function calculateSuggestedSingleMatchedHedgeStake(args: {
  scenarioId: SingleMatchedBettingCalculatedScenarioId;
  mainStake: number;
  mainOdds: number;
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
    mainProfit,
    rewardValue = 0,
    retentionRate = 0,
    hedge1Odds,
    hedge1CommissionRate,
  } = args;
  const retainedRewardValue = (retentionRate / 100) * rewardValue;

  switch (scenarioId) {
    case "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO":
      return (
        (mainOdds * mainStake) /
        getLayDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET":
      return mainProfit / getLayDenominator(hedge1Odds, hedge1CommissionRate);
    case "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET":
      return (
        (mainOdds * mainStake - retainedRewardValue) /
        getLayDenominator(hedge1Odds, hedge1CommissionRate)
      );
    case "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO":
      return mainOdds < hedge1Odds
        ? ((mainOdds - 1) * mainStake) / (hedge1Odds - 1)
        : mainStake / hedge1CommissionRate;
    case "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET":
      return (mainProfit - mainStake) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET":
      return (mainProfit - retainedRewardValue) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO":
      return mainOdds < hedge1Odds
        ? mainStake / hedge1CommissionRate
        : ((mainOdds - 1) * mainStake) / (hedge1Odds - 1);
    case "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET":
    case "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET":
      return mainProfit / (hedge1Odds - 1);
  }
}

export function calculateSingleMatchedBettingScenario(
  args: SingleMatchedBettingScenarioInput,
): SingleMatchedBettingScenarioResult {
  const {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommission = 0,
    hedge1Odds,
    hedge1Commission = 2,
    hedge1Stake,
    rewardValue,
    retentionRate,
  } = args;
  const main = emptyLegValues();
  const hedge1 = emptyLegValues();
  const outcomes = emptyScenarioOutcomeSummary();

  const hasValidMainInputs =
    isPositiveFiniteNumber(mainStake) && isPositiveFiniteNumber(mainOdds);

  if (!hasValidMainInputs) {
    return { main, hedge1, outcomes };
  }

  const mainStakeRaw = mainStake;
  const mainCommissionRate = 1 - mainCommission / 100;
  const hedge1CommissionRate = 1 - hedge1Commission / 100;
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
    return { main, hedge1, outcomes };
  }

  const rawSuggestedHedgeStake = calculateSuggestedSingleMatchedHedgeStake({
    scenarioId,
    mainStake,
    mainOdds,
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
    return { main, hedge1, outcomes };
  }

  const hedgeRiskRaw = -((hedge1Odds - 1) * hedgeStake);
  const hedgeProfitRaw = hedgeStake * hedge1CommissionRate;

  hedge1.stake = roundToCents(hedgeStake);
  hedge1.risk = roundToCents(hedgeRiskRaw);
  hedge1.profit = roundToCents(hedgeProfitRaw);
  hedge1.yield = calculateYield(hedge1.profit, hedge1.risk);

  outcomes.mainWins.mainProfit = main.profit;
  outcomes.mainWins.hedge1Risk = hedge1.risk;
  outcomes.mainWins.balance = roundToCents(mainProfitRaw + hedgeRiskRaw);
  outcomes.mainWins.yield =
    main.stake === 0
      ? 0
      : roundToCents((outcomes.mainWins.balance / main.stake) * 100);

  outcomes.hedge1Wins.mainRisk = main.risk;
  outcomes.hedge1Wins.hedge1Profit = hedge1.profit;
  outcomes.hedge1Wins.balance = roundToCents(
    hedgeProfitRaw + mainRiskRaw + retainedProfitRaw,
  );
  outcomes.hedge1Wins.yield =
    hedge1.stake === 0
      ? 0
      : roundToCents((outcomes.hedge1Wins.balance / hedge1.stake) * 100);

  outcomes.totals.mainStake = main.stake;
  outcomes.totals.hedge1Stake = hedge1.stake;
  outcomes.totals.turnover = roundToCents(mainStakeRaw + hedgeStake);
  outcomes.totals.risk = roundToCents(mainRiskRaw + hedgeRiskRaw);
  outcomes.totals.totalGain = roundToCents(
    mainProfitRaw + hedgeProfitRaw + retainedProfitRaw,
  );
  outcomes.totals.guaranteedBalance = roundToCents(
    Math.min(outcomes.mainWins.balance, outcomes.hedge1Wins.balance),
  );
  outcomes.totals.yield =
    outcomes.totals.turnover === 0
      ? 0
      : roundToCents(
          (outcomes.totals.guaranteedBalance / outcomes.totals.turnover) * 100,
        );

  return { main, hedge1, outcomes, rawSuggestedHedgeStake };
}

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

function emptyScenarioOutcomeSummary(): ScenarioOutcomeSummary {
  return {
    mainWins: {
      mainProfit: 0,
      hedge1Risk: 0,
      balance: 0,
      yield: 0,
    },
    hedge1Wins: {
      mainRisk: 0,
      hedge1Profit: 0,
      balance: 0,
      yield: 0,
    },
    totals: {
      mainStake: 0,
      hedge1Stake: 0,
      turnover: 0,
      risk: 0,
      guaranteedBalance: 0,
      totalGain: 0,
      yield: 0,
    },
  };
}

function getLayDenominator(
  layOdds: number,
  commissionRateAfterCommission: number,
): number {
  return layOdds - (1 - commissionRateAfterCommission);
}

function isUseFreebetScenario(
  scenarioId: SingleMatchedBettingCalculatedScenarioId,
): boolean {
  return scenarioId.endsWith("_USE_FREEBET");
}

function isGenerateFreebetScenario(
  scenarioId: SingleMatchedBettingCalculatedScenarioId,
): boolean {
  return scenarioId.endsWith("_GENERATE_FREEBET");
}

function hasValidRewardInputs(args: {
  scenarioId: SingleMatchedBettingCalculatedScenarioId;
  rewardValue?: number;
  retentionRate?: number;
}): boolean {
  const { scenarioId, rewardValue, retentionRate } = args;

  return (
    !isGenerateFreebetScenario(scenarioId) ||
    (isPositiveFiniteNumber(rewardValue) &&
      typeof retentionRate === "number" &&
      retentionRate >= 0 &&
      retentionRate <= 100)
  );
}

function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
