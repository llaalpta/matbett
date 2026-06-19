import type { ScenarioId } from "../../schemas/bet-scenarios";

export type CalculatedLegValues = {
  stake: number;
  profit: number;
  risk: number;
  yield: number;
};

export type ScenarioOutcomeRow = {
  key: "mainWins" | "hedge1Wins" | "hedge2Wins";
  label: string;
  main: number;
  hedge1: number;
  hedge2?: number;
  balance: number;
  yield: number;
};

export type ScenarioOutcomeSummary = {
  mainWins: {
    mainProfit: number;
    hedge1Risk: number;
    hedge2Risk?: number;
    balance: number;
    yield: number;
  };
  hedge1Wins: {
    mainRisk: number;
    mainProfit?: number;
    hedge1Profit: number;
    hedge2Profit?: number;
    hedge2Risk?: number;
    balance: number;
    yield: number;
  };
  hedge2Wins?: {
    mainRisk?: number;
    mainProfit?: number;
    hedge1Risk?: number;
    hedge1Profit?: number;
    hedge2Profit: number;
    balance: number;
    yield: number;
  };
  rows: ScenarioOutcomeRow[];
  totals: {
    mainStake: number;
    hedge1Stake: number;
    hedge2Stake?: number;
    turnover: number;
    risk: number;
    guaranteedBalance: number;
    totalGain: number;
    yield: number;
  };
};

export type BetScenarioResult = {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2?: CalculatedLegValues;
  outcomes: ScenarioOutcomeSummary;
  rawSuggestedHedgeStake?: number;
  rawSuggestedHedge2Stake?: number;
};

export type SingleMatchedBettingScenarioResult = BetScenarioResult;

export type BetScenarioInput = {
  scenarioId: CalculatedBetScenarioId;
  mainStake?: number;
  mainOdds?: number;
  mainCommission?: number;
  hedge1Odds?: number;
  hedge1Commission?: number;
  hedge1Stake?: number;
  hedge2Odds?: number;
  hedge2Commission?: number;
  hedge2Stake?: number;
  unmatchedMatchedStake?: number;
  unmatchedCancelledStake?: number;
  rewardValue?: number;
  retentionRate?: number;
};

export type SingleMatchedBettingScenarioInput = BetScenarioInput;

export type BetBatchTotalsCalculationLeg = {
  profit?: number;
  risk?: number;
};

export type StandaloneLegCalculationInput = {
  stake?: number;
  odds?: number;
  commission?: number;
};

export const calculatedBetScenarioIds = [
  "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED",
  "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO",
  "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_STANDARD_PREPAYMENT",
  "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_UNDERLAY_PREPAYMENT",
  "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO",
  "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET",
  "SINGLE_MATCHED_BETTING_OVERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_GENERATE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_STANDARD_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_NO_PROMO",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_USE_FREEBET",
  "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_PREPAYMENT",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_USE_FREEBET",
  "SINGLE_DUTCHING_3_OPTIONS_STANDARD_GENERATE_FREEBET",
  "SINGLE_DUTCHING_3_OPTIONS_UNDERLAY_NO_PROMO",
  "COMBINED_2_DUTCHING_STANDARD_NO_PROMO",
  "COMBINED_2_DUTCHING_STANDARD_USE_FREEBET",
  "COMBINED_2_DUTCHING_STANDARD_GENERATE_FREEBET",
  "COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO",
  "COMBINED_2_MATCHED_BETTING_STANDARD_USE_FREEBET",
  "COMBINED_2_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
] as const satisfies readonly ScenarioId[];

export const singleMatchedBettingCalculatedScenarioIds =
  calculatedBetScenarioIds;

export type CalculatedBetScenarioId = (typeof calculatedBetScenarioIds)[number];

export type SingleMatchedBettingCalculatedScenarioId = CalculatedBetScenarioId;

const calculatedBetScenarioIdSet = new Set<string>(calculatedBetScenarioIds);

export function isCalculatedBetScenario(
  scenarioId?: string,
): scenarioId is CalculatedBetScenarioId {
  return Boolean(scenarioId && calculatedBetScenarioIdSet.has(scenarioId));
}

export function isSingleMatchedBettingCalculatedScenario(
  scenarioId?: string,
): scenarioId is SingleMatchedBettingCalculatedScenarioId {
  return isCalculatedBetScenario(scenarioId);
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
      ? roundToCents((odds - 1) * stake * getCommissionRate(commission))
      : 0;

  return {
    stake,
    profit,
    risk,
    yield: calculateYield(profit, risk),
  };
}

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
    unmatchedMatchedStake,
    unmatchedCancelledStake,
    rewardValue,
    retentionRate,
  } = args;
  const main = emptyLegValues();
  const hedge1 = emptyLegValues();
  const hedge2 = shouldUseThirdLeg(scenarioId) ? emptyLegValues() : undefined;
  const emptyResult = {
    main,
    hedge1,
    hedge2,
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

function calculateUnmatchedScenario(args: {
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
    rawSuggestedHedgeStake: hedge1OriginalStake,
    rawSuggestedHedge2Stake: hedge2StakeRaw,
  };
}

function calculatePrepaymentScenario(args: {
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
    rawSuggestedHedgeStake,
    rawSuggestedHedge2Stake,
  };
}

function calculateDutchingThreeOptionsScenario(args: {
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

function calculateCombinedTwoLinesScenario(args: {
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
    ? calculateBackValues(effectiveHedge1Stake, hedge1Odds, hedge1CommissionRate)
    : calculateLayValues(effectiveHedge1Stake, hedge1Odds, hedge1CommissionRate);
  const hedge2Raw = isCombinedTwoDutchingScenario(scenarioId)
    ? calculateBackValues(effectiveHedge2Stake, hedge2Odds, hedge2CommissionRate)
    : calculateLayValues(effectiveHedge2Stake, hedge2Odds, hedge2CommissionRate);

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

type RawLegValues = {
  stake: number;
  profit: number;
  risk: number;
};

function calculateHedge1Values(args: {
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

function calculateLayValues(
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

function calculateBackValues(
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

function applyRawValues(target: CalculatedLegValues, values: RawLegValues) {
  target.stake = roundToCents(values.stake);
  target.risk = roundToCents(values.risk);
  target.profit = roundToCents(values.profit);
  target.yield = calculateYield(target.profit, target.risk);
}

function calculateDutchingTwoOptionsHedgeStake(args: {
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
          ((mainOdds - 1) * mainStake -
            (hedge2Odds - 1) * hedge2Stake) /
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

function buildTwoLegOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  retainedProfitRaw: number;
  hedge1WinsLabel?: string;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    retainedProfitRaw,
    hedge1WinsLabel = "Gana la cobertura",
  } = args;
  const mainBalance = roundToCents(mainProfitRaw + hedge1RiskRaw);
  const hedge1Balance = roundToCents(
    hedge1ProfitRaw + mainRiskRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: hedge1WinsLabel,
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    totalGain: main.profit + hedge1.profit + retainedProfitRaw,
  });
}

function buildThreeLegDutchingOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const hedge1Balance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + hedge2RiskRaw + retainedProfitRaw,
  );
  const hedge2Balance = roundToCents(
    mainRiskRaw + hedge1RiskRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la segunda apuesta",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la tercera apuesta",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedge2Balance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedge2Balance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Risk: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainRisk: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

function buildCombinedTwoLinesOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const hedge1Balance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + retainedProfitRaw,
  );
  const hedge2Balance = roundToCents(
    mainRiskRaw + hedge1RiskRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "hedge1Wins",
      label: "Pierde selección 1",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: 0,
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana selección 1 y pierde selección 2",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedge2Balance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedge2Balance / hedge2.stake) * 100),
    },
    {
      key: "mainWins",
      label: "Gana la combinada",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Risk: rows[2].hedge2,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    hedge1Wins: {
      mainRisk: rows[0].main,
      hedge1Profit: rows[0].hedge1,
      hedge2Profit: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge2Wins: {
      mainRisk: rows[1].main,
      hedge1Risk: rows[1].hedge1,
      hedge2Profit: rows[1].hedge2 ?? 0,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

function buildThreeLegUnmatchedOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const hedgeBalance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la cobertura original",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedgeBalance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedgeBalance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la nueva cobertura",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedgeBalance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedgeBalance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Profit: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainRisk: rows[2].main,
      hedge1Profit: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

function buildThreeLegPrepaymentOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2ProfitRaw,
  );
  const hedge1Balance = roundToCents(
    mainProfitRaw + hedge1ProfitRaw + hedge2RiskRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la cobertura",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la nueva apuesta",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: mainBalance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((mainBalance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: 0,
      mainProfit: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Risk: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainProfit: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit,
  });
}

function buildOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2?: CalculatedLegValues;
  rows: ScenarioOutcomeRow[];
  mainWins: ScenarioOutcomeSummary["mainWins"];
  hedge1Wins: ScenarioOutcomeSummary["hedge1Wins"];
  hedge2Wins?: ScenarioOutcomeSummary["hedge2Wins"];
  totalGain: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    rows,
    mainWins,
    hedge1Wins,
    hedge2Wins,
    totalGain,
  } = args;
  const turnover = roundToCents(
    main.stake + hedge1.stake + (hedge2?.stake ?? 0),
  );
  const guaranteedBalance = roundToCents(
    Math.min(...rows.map((row) => row.balance)),
  );
  const risk = roundToCents(main.risk + hedge1.risk + (hedge2?.risk ?? 0));

  return {
    mainWins,
    hedge1Wins,
    hedge2Wins,
    rows,
    totals: {
      mainStake: main.stake,
      hedge1Stake: hedge1.stake,
      hedge2Stake: hedge2?.stake,
      turnover,
      risk,
      guaranteedBalance,
      totalGain: roundToCents(totalGain),
      yield:
        turnover === 0 ? 0 : roundToCents((guaranteedBalance / turnover) * 100),
    },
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
    rows: [],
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

function getBackDenominator(
  backOdds: number,
  commissionRateAfterCommission: number,
): number {
  return (
    backOdds * commissionRateAfterCommission - commissionRateAfterCommission + 1
  );
}

function getCommissionRate(commission: number): number {
  return (100 - commission) / 100;
}

function isUseFreebetScenario(scenarioId: CalculatedBetScenarioId): boolean {
  return scenarioId.includes("_USE_FREEBET");
}

function isGenerateFreebetScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.includes("_GENERATE_FREEBET");
}

function isUnmatchedScenario(scenarioId: CalculatedBetScenarioId): boolean {
  return scenarioId.endsWith("_UNMATCHED");
}

function isPrepaymentScenario(scenarioId: CalculatedBetScenarioId): boolean {
  return scenarioId.endsWith("_PREPAYMENT");
}

function isDutchingTwoOptionsScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("SINGLE_DUTCHING_2_OPTIONS_");
}

function isDutchingThreeOptionsScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("SINGLE_DUTCHING_3_OPTIONS_");
}

function isCombinedTwoLinesScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_2_");
}

function isCombinedTwoDutchingScenario(
  scenarioId: CalculatedBetScenarioId,
): boolean {
  return scenarioId.startsWith("COMBINED_2_DUTCHING_");
}

function shouldUseThirdLeg(scenarioId: CalculatedBetScenarioId): boolean {
  return (
    isUnmatchedScenario(scenarioId) ||
    isPrepaymentScenario(scenarioId) ||
    isDutchingThreeOptionsScenario(scenarioId) ||
    isCombinedTwoLinesScenario(scenarioId)
  );
}

function hasValidRewardInputs(args: {
  scenarioId: CalculatedBetScenarioId;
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

function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
