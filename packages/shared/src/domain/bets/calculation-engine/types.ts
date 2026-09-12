import type { CalculatedBetScenarioId } from "./scenario-registry.js";

export type CalculatedLegValues = {
  stake: number;
  profit: number;
  risk: number;
  yield: number;
};

export type ScenarioOutcomeRow = {
  key: "mainWins" | "hedge1Wins" | "hedge2Wins" | "hedge3Wins";
  label: string;
  main: number;
  hedge1: number;
  hedge2?: number;
  hedge3?: number;
  balance: number;
  yield: number;
};

export type ScenarioOutcomeSummary = {
  mainWins: {
    mainProfit: number;
    hedge1Risk: number;
    hedge2Risk?: number;
    hedge3Risk?: number;
    balance: number;
    yield: number;
  };
  hedge1Wins: {
    mainRisk: number;
    mainProfit?: number;
    hedge1Profit: number;
    hedge2Profit?: number;
    hedge2Risk?: number;
    hedge3Profit?: number;
    hedge3Risk?: number;
    balance: number;
    yield: number;
  };
  hedge2Wins?: {
    mainRisk?: number;
    mainProfit?: number;
    hedge1Risk?: number;
    hedge1Profit?: number;
    hedge2Profit: number;
    hedge3Profit?: number;
    hedge3Risk?: number;
    balance: number;
    yield: number;
  };
  hedge3Wins?: {
    mainRisk?: number;
    mainProfit?: number;
    hedge1Risk?: number;
    hedge1Profit?: number;
    hedge2Risk?: number;
    hedge2Profit?: number;
    hedge3Profit: number;
    balance: number;
    yield: number;
  };
  rows: ScenarioOutcomeRow[];
  totals: {
    mainStake: number;
    hedge1Stake: number;
    hedge2Stake?: number;
    hedge3Stake?: number;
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
  hedge3?: CalculatedLegValues;
  outcomes: ScenarioOutcomeSummary;
  adjustment?:
    | {
        type: "UNMATCHED";
        originalStake: number;
        activeStake: number;
        matchedStake: number;
        cancelledStake: number;
        originalProfit: number;
        originalRisk: number;
        originalYield: number;
      }
    | {
        type: "PREPAYMENT";
        originalStake: number;
        originalProfit: number;
        originalRisk: number;
        originalYield: number;
      };
  rawSuggestedHedgeStake?: number;
  rawSuggestedHedge2Stake?: number;
  rawSuggestedHedge3Stake?: number;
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
  hedge3Odds?: number;
  hedge3Commission?: number;
  hedge3Stake?: number;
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
