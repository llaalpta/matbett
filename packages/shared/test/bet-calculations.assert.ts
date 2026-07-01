import assert from "node:assert/strict";

import {
  BetBatchListInputSchema,
  BetListInputSchema,
  AccountLedgerListInputSchema,
  RegisterBetsBatchSchema,
  UpdateBookmakerAccountInputSchema,
  buildDefaultStakeAllocation,
  calculateOpenExposure,
  calculateBetScenario,
  calculateLossesCashbackAmount,
  calculateSettlementMovementAmount,
  calculatedBetScenarioIds,
  deriveBetSide,
  getAvailableScenarioOptions,
  getRewardLifecyclePolicy,
  normalizeAllocationToExposure,
  scenarioIds,
  type CalculatedBetScenarioId,
} from "../src";

const baseInput = {
  mainStake: 25,
  mainOdds: 2.8,
  hedge1Odds: 2.9,
  hedge1Commission: 2,
  rewardValue: 50,
  retentionRate: 80,
};

const scenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  guaranteedBalance: number;
}[] = [
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO",
    hedgeStake: 24.31,
    guaranteedBalance: -1.18,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET",
    hedgeStake: 15.63,
    guaranteedBalance: 15.31,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
    hedgeStake: 10.42,
    guaranteedBalance: 25.21,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO",
    hedgeStake: 23.68,
    guaranteedBalance: -1.79,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET",
    hedgeStake: 10.53,
    guaranteedBalance: 10.32,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET",
    hedgeStake: 2.63,
    guaranteedBalance: 17.58,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO",
    hedgeStake: 25.51,
    guaranteedBalance: -3.47,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET",
    hedgeStake: 23.68,
    guaranteedBalance: 0,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET",
    hedgeStake: 23.68,
    guaranteedBalance: 0,
  },
];

const adjustmentScenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  hedge2Stake: number;
  guaranteedBalance: number;
}[] = [
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED",
    hedgeStake: 19.31,
    hedge2Stake: 4.68,
    guaranteedBalance: -1.5,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED",
    hedgeStake: 10.63,
    hedge2Stake: 4.68,
    guaranteedBalance: 14.99,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED",
    hedgeStake: 5.42,
    hedge2Stake: 4.68,
    guaranteedBalance: 24.89,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_STANDARD_PREPAYMENT",
    hedgeStake: 24.31,
    hedge2Stake: 22.89,
    guaranteedBalance: 45.93,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_UNDERLAY_PREPAYMENT",
    hedgeStake: 23.68,
    hedge2Stake: 22.31,
    guaranteedBalance: 45.9,
  },
  {
    scenarioId: "SINGLE_MATCHED_BETTING_OVERLAY_PREPAYMENT",
    hedgeStake: 25.51,
    hedge2Stake: 24.03,
    guaranteedBalance: 45.97,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_STANDARD_PREPAYMENT",
    hedgeStake: 24.46,
    hedge2Stake: 22.89,
    guaranteedBalance: 67.65,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_PREPAYMENT",
    hedgeStake: 45,
    hedge2Stake: 42.12,
    guaranteedBalance: 86.67,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_PREPAYMENT",
    hedgeStake: 13.43,
    hedge2Stake: 12.57,
    guaranteedBalance: 57.43,
  },
];

const dutchingTwoOptionsScenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  guaranteedBalance: number;
}[] = [
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO",
    hedgeStake: 24.46,
    guaranteedBalance: 20.54,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_STANDARD_USE_FREEBET",
    hedgeStake: 15.72,
    guaranteedBalance: 29.28,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_STANDARD_GENERATE_FREEBET",
    hedgeStake: 10.48,
    guaranteedBalance: 34.52,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_NO_PROMO",
    hedgeStake: 45,
    guaranteedBalance: 0,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_USE_FREEBET",
    hedgeStake: 20,
    guaranteedBalance: 25,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_NO_PROMO",
    hedgeStake: 13.43,
    guaranteedBalance: 0,
  },
  {
    scenarioId: "SINGLE_DUTCHING_2_OPTIONS_OVERLAY_USE_FREEBET",
    hedgeStake: 13.43,
    guaranteedBalance: 25,
  },
];

const dutchingThreeOptionsScenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  hedge2Stake: number;
  guaranteedBalance: number;
}[] = [
  {
    scenarioId: "SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO",
    hedgeStake: 24.14,
    hedge2Stake: 22.58,
    guaranteedBalance: -2.67,
  },
  {
    scenarioId: "SINGLE_DUTCHING_3_OPTIONS_STANDARD_USE_FREEBET",
    hedgeStake: 15.83,
    hedge2Stake: 14.81,
    guaranteedBalance: 14.35,
  },
  {
    scenarioId: "SINGLE_DUTCHING_3_OPTIONS_STANDARD_GENERATE_FREEBET",
    hedgeStake: 10.48,
    hedge2Stake: 9.81,
    guaranteedBalance: 24.71,
  },
  {
    scenarioId: "SINGLE_DUTCHING_3_OPTIONS_UNDERLAY_NO_PROMO",
    hedgeStake: 23.24,
    hedge2Stake: 21.76,
    guaranteedBalance: -3.47,
  },
];

const combinedTwoLinesInput = {
  ...baseInput,
  mainOdds: 3.96,
  hedge2Odds: 3.1,
  hedge2Commission: 2,
};

const combinedTwoLinesScenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  hedge2Stake: number;
  guaranteedBalance: number;
  turnover: number;
  rowBalances: readonly number[];
}[] = [
  {
    scenarioId: "COMBINED_2_DUTCHING_STANDARD_NO_PROMO",
    hedgeStake: 23.37,
    hedge2Stake: 32.59,
    guaranteedBalance: 18.04,
    turnover: 80.96,
    rowBalances: [18.51, 18.7, 18.04],
  },
  {
    scenarioId: "COMBINED_2_DUTCHING_STANDARD_USE_FREEBET",
    hedgeStake: 17.47,
    hedge2Stake: 24.36,
    guaranteedBalance: 32.17,
    turnover: 66.83,
    rowBalances: [32.52, 32.66, 32.17],
  },
  {
    scenarioId: "COMBINED_2_DUTCHING_STANDARD_GENERATE_FREEBET",
    hedgeStake: 13.93,
    hedge2Stake: 19.42,
    guaranteedBalance: 40.65,
    turnover: 58.35,
    rowBalances: [40.93, 41.04, 40.65],
  },
  {
    scenarioId: "COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO",
    hedgeStake: 10.94,
    hedge2Stake: 32.14,
    guaranteedBalance: -14.28,
    turnover: 68.08,
    rowBalances: [-14.28, -14.28, -14.28],
  },
  {
    scenarioId: "COMBINED_2_MATCHED_BETTING_STANDARD_USE_FREEBET",
    hedgeStake: 8.18,
    hedge2Stake: 24.03,
    guaranteedBalance: 8.01,
    turnover: 57.21,
    rowBalances: [8.01, 8.01, 8.01],
  },
  {
    scenarioId: "COMBINED_2_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
    hedgeStake: 6.52,
    hedge2Stake: 19.16,
    guaranteedBalance: 21.39,
    turnover: 50.68,
    rowBalances: [21.39, 21.39, 21.39],
  },
];

const combinedThreeLinesInput = {
  ...baseInput,
  mainOdds: 3.96,
  hedge2Odds: 3.1,
  hedge2Commission: 2,
  hedge3Odds: 3.4,
  hedge3Commission: 2,
};

const combinedThreeLinesScenarioExpectations: {
  scenarioId: CalculatedBetScenarioId;
  hedgeStake: number;
  hedge2Stake: number;
  hedge3Stake: number;
  guaranteedBalance: number;
  turnover: number;
  rowBalances: readonly number[];
}[] = [
  {
    scenarioId: "COMBINED_3_MATCHED_BETTING_STANDARD_NO_PROMO",
    hedgeStake: 3.17,
    hedge2Stake: 9.32,
    hedge3Stake: 29.29,
    guaranteedBalance: -21.89,
    turnover: 66.78,
    rowBalances: [-21.89, -21.89, -21.89, -21.89],
  },
  {
    scenarioId: "COMBINED_3_MATCHED_BETTING_STANDARD_USE_FREEBET",
    hedgeStake: 2.37,
    hedge2Stake: 6.97,
    hedge3Stake: 21.89,
    guaranteedBalance: 2.32,
    turnover: 56.23,
    rowBalances: [2.32, 2.32, 2.32, 2.32],
  },
  {
    scenarioId: "COMBINED_3_MATCHED_BETTING_STANDARD_GENERATE_FREEBET",
    hedgeStake: 1.89,
    hedge2Stake: 5.55,
    hedge3Stake: 17.46,
    guaranteedBalance: 16.85,
    turnover: 49.9,
    rowBalances: [16.85, 16.85, 16.85, 16.85],
  },
  {
    scenarioId: "COMBINED_3_DUTCHING_STANDARD_NO_PROMO",
    hedgeStake: 16.36,
    hedge2Stake: 22.81,
    hedge3Stake: 29.71,
    guaranteedBalance: 5.13,
    turnover: 93.88,
    rowBalances: [5.45, 5.58, 5.72, 5.13],
  },
  {
    scenarioId: "COMBINED_3_DUTCHING_STANDARD_USE_FREEBET",
    hedgeStake: 12.22,
    hedge2Stake: 17.05,
    hedge3Stake: 22.21,
    guaranteedBalance: 22.52,
    turnover: 76.48,
    rowBalances: [22.76, 22.86, 22.96, 22.52],
  },
  {
    scenarioId: "COMBINED_3_DUTCHING_STANDARD_GENERATE_FREEBET",
    hedgeStake: 9.75,
    hedge2Stake: 13.59,
    hedge3Stake: 17.71,
    guaranteedBalance: 32.95,
    turnover: 66.05,
    rowBalances: [33.15, 33.23, 33.31, 32.95],
  },
];

const betListInput = BetListInputSchema.parse({
  pageIndex: 0,
  pageSize: 20,
  status: null,
  bookmakerAccountId: null,
  promotionId: null,
  qualifyConditionId: null,
  usageTrackingId: null,
  batchId: null,
  placedFrom: null,
  placedTo: null,
});
const batchListInput = BetBatchListInputSchema.parse({
  pageIndex: 0,
  pageSize: 20,
  strategyKind: null,
  status: null,
  bookmakerAccountId: null,
});

assert.equal(betListInput.status, undefined);
assert.equal(betListInput.bookmakerAccountId, undefined);
assert.equal(betListInput.placedFrom, undefined);
assert.equal(batchListInput.strategyKind, undefined);
assert.equal(batchListInput.status, undefined);

const calculatedScenarioIdSet = new Set<string>(calculatedBetScenarioIds);
const unavailableCalculatedScenarios = getAvailableScenarioOptions({
  scenarioIds: calculatedBetScenarioIds,
}).scenarios.filter((scenario) => !calculatedScenarioIdSet.has(scenario.id));
const uncalculatedScenarioIds = scenarioIds.filter(
  (scenarioId) => !calculatedScenarioIdSet.has(scenarioId),
);

assert.deepEqual(unavailableCalculatedScenarios, []);
assert.deepEqual(uncalculatedScenarioIds, []);

for (const expectation of scenarioExpectations) {
  const result = calculateBetScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
}

for (const expectation of dutchingTwoOptionsScenarioExpectations) {
  const result = calculateBetScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
}

for (const expectation of dutchingThreeOptionsScenarioExpectations) {
  const result = calculateBetScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
    hedge2Odds: 3.1,
    hedge2Commission: 2,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(result.hedge2?.stake, expectation.hedge2Stake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
  assert.equal(result.outcomes.rows.length, 3);
}

for (const expectation of combinedTwoLinesScenarioExpectations) {
  const result = calculateBetScenario({
    ...combinedTwoLinesInput,
    scenarioId: expectation.scenarioId,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(result.hedge2?.stake, expectation.hedge2Stake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
  assert.equal(result.outcomes.totals.turnover, expectation.turnover);
  assert.deepEqual(
    result.outcomes.rows.map((row) => row.label),
    [
      "Pierde selección 1",
      "Gana selección 1 y pierde selección 2",
      "Gana la combinada",
    ],
  );
  assert.deepEqual(
    result.outcomes.rows.map((row) => row.balance),
    expectation.rowBalances,
  );
}

for (const expectation of combinedThreeLinesScenarioExpectations) {
  const result = calculateBetScenario({
    ...combinedThreeLinesInput,
    scenarioId: expectation.scenarioId,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(result.hedge2?.stake, expectation.hedge2Stake);
  assert.equal(result.hedge3?.stake, expectation.hedge3Stake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
  assert.equal(result.outcomes.totals.turnover, expectation.turnover);
  assert.equal(result.outcomes.rows.length, 4);
  assert.deepEqual(
    result.outcomes.rows.map((row) => row.balance),
    expectation.rowBalances,
  );
}

for (const expectation of adjustmentScenarioExpectations) {
  const preliminaryResult = calculateBetScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
    hedge2Odds: 3.1,
    hedge2Commission: 2,
  });
  const originalHedgeStake = preliminaryResult.hedge1.stake;
  const isUnmatchedScenario = expectation.scenarioId.endsWith("_UNMATCHED");
  const result = calculateBetScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
    hedge2Odds: 3.1,
    hedge2Commission: 2,
    unmatchedMatchedStake: isUnmatchedScenario
      ? Math.max(0, originalHedgeStake - 5)
      : undefined,
    unmatchedCancelledStake: isUnmatchedScenario ? 5 : undefined,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(result.hedge2?.stake, expectation.hedge2Stake);
  if (isUnmatchedScenario) {
    assert.equal(result.adjustment?.type, "UNMATCHED");
    assert.equal(result.adjustment?.originalStake, originalHedgeStake);
    assert.equal(result.adjustment?.activeStake, expectation.hedgeStake);
    assert.equal(
      result.adjustment?.matchedStake,
      Math.max(0, originalHedgeStake - 5),
    );
    assert.equal(result.adjustment?.cancelledStake, 5);
    assert.equal(
      result.adjustment?.originalProfit,
      preliminaryResult.hedge1.profit,
    );
    assert.equal(
      result.adjustment?.originalRisk,
      preliminaryResult.hedge1.risk,
    );
    assert.equal(
      result.adjustment?.originalYield,
      preliminaryResult.hedge1.yield,
    );
  } else {
    assert.equal(result.adjustment?.type, "PREPAYMENT");
    assert.equal(result.adjustment?.originalStake, result.main.stake);
    assert.equal(result.adjustment?.originalProfit, result.main.profit);
    assert.equal(result.adjustment?.originalRisk, result.main.risk);
    assert.equal(result.adjustment?.originalYield, result.main.yield);
  }
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
  assert.equal(result.outcomes.rows.length, 3);
}

const rewardOutsideUsagePolicy = getRewardLifecyclePolicy({
  isPersisted: true,
  rewardType: "FREEBET",
  rewardStatus: "RECEIVED",
  promotionStatus: "ACTIVE",
  phaseStatus: "ACTIVE",
  qualifyConditionStatuses: [],
  usageTimeframeState: {
    state: "after_end",
    resolved: true,
    start: new Date("2026-05-01T00:00:00.000Z"),
    end: new Date("2026-05-31T23:59:59.000Z"),
  },
});

assert.equal(rewardOutsideUsagePolicy.betEntry.enabled, false);
assert.equal(
  rewardOutsideUsagePolicy.betEntry.reasons.some(
    (reason) => reason.code === "outside_usage_timeframe",
  ),
  true,
);

const rewardUsageUnavailablePolicy = getRewardLifecyclePolicy({
  isPersisted: true,
  rewardType: "FREEBET",
  rewardStatus: "RECEIVED",
  promotionStatus: "ACTIVE",
  phaseStatus: "ACTIVE",
  qualifyConditionStatuses: [],
  usageAvailable: false,
});

assert.equal(rewardUsageUnavailablePolicy.betEntry.enabled, false);
assert.equal(
  rewardUsageUnavailablePolicy.betEntry.reasons.some(
    (reason) => reason.code === "reward_usage_unavailable",
  ),
  true,
);

assert.deepEqual(
  calculateLossesCashbackAmount({
    calculationMethod: "NET_LOSS",
    cashbackPercentage: 50,
    maxCashbackAmount: 100,
    totalStakes: 80,
    totalWinnings: 20,
    totalLosses: 60,
  }),
  {
    baseAmount: 40,
    rawCashbackAmount: 20,
    calculatedCashbackAmount: 20,
    appliedMaxLimit: 0,
  },
);

assert.deepEqual(
  calculateLossesCashbackAmount({
    calculationMethod: "GROSS_LOSS",
    cashbackPercentage: 50,
    maxCashbackAmount: 20,
    totalStakes: 80,
    totalWinnings: 50,
    totalLosses: 60,
  }),
  {
    baseAmount: 60,
    rawCashbackAmount: 30,
    calculatedCashbackAmount: 20,
    appliedMaxLimit: 10,
  },
);

assert.deepEqual(
  calculateLossesCashbackAmount({
    calculationMethod: "STAKES_ONLY",
    cashbackPercentage: 25,
    maxCashbackAmount: 100,
    totalStakes: 33.33,
    totalWinnings: 0,
    totalLosses: 0,
  }),
  {
    baseAmount: 33.33,
    rawCashbackAmount: 8.33,
    calculatedCashbackAmount: 8.33,
    appliedMaxLimit: 0,
  },
);

assert.deepEqual(
  calculateLossesCashbackAmount({
    calculationMethod: "NET_LOSS",
    cashbackPercentage: 0,
    maxCashbackAmount: 0,
    totalStakes: 25,
    totalWinnings: 5,
    totalLosses: 30,
  }),
  {
    baseAmount: 25,
    rawCashbackAmount: 0,
    calculatedCashbackAmount: 0,
    appliedMaxLimit: 0,
  },
);

const enhancedOddsBatch = createEnhancedOddsBatch();
assert.equal(
  RegisterBetsBatchSchema.safeParse(enhancedOddsBatch).success,
  true,
);

assert.equal(
  RegisterBetsBatchSchema.safeParse({
    ...enhancedOddsBatch,
    legs: enhancedOddsBatch.legs.map((leg) => ({
      ...leg,
      enhancedOdds: undefined,
    })),
  }).success,
  false,
);

assert.equal(
  RegisterBetsBatchSchema.safeParse({
    ...enhancedOddsBatch,
    legs: enhancedOddsBatch.legs.map((leg) => ({
      ...leg,
      participations: [],
    })),
  }).success,
  false,
);

assert.equal(
  deriveBetSide({
    strategy: { kind: "HEDGE", strategyType: "MATCHED_BETTING" },
    legRole: "HEDGE1",
  }),
  "LAY",
);

assert.equal(
  calculateOpenExposure({ side: "LAY", stake: 24.5, risk: -44.24 }),
  44.24,
);

assert.deepEqual(
  normalizeAllocationToExposure({
    allocation: { ...buildDefaultStakeAllocation(10), bonus: 5 },
    exposure: 20,
  }),
  { real: 15, bonus: 5, freebet: 0 },
);

assert.equal(
  calculateSettlementMovementAmount({
    returnedStake: 20,
    actualProfit: 14.25,
  }),
  34.25,
);

assert.deepEqual(
  UpdateBookmakerAccountInputSchema.parse({
    id: "account_update_without_balance_defaults",
    data: { bookmaker: "Bet365" },
  }).data,
  { bookmaker: "Bet365" },
);

assert.equal(
  UpdateBookmakerAccountInputSchema.safeParse({
    id: "account_update_with_balance",
    data: { realBalance: 100 },
  }).success,
  false,
);

assert.deepEqual(
  AccountLedgerListInputSchema.parse({
    accountId: "account_ledger_list",
  }),
  {
    accountId: "account_ledger_list",
    pageIndex: 0,
    pageSize: 20,
  },
);

function createEnhancedOddsBatch() {
  return {
    operation: { lineMode: "SINGLE" },
    strategy: { kind: "NONE" },
    calculation: {},
    events: [
      {
        eventName: "Enhanced odds event",
        marketName: "1x2",
        eventOptions: "TWO_OPTIONS",
      },
    ],
    legs: [
      {
        legOrder: 0,
        bookmakerAccountId: "account_enhanced_odds",
        selections: [{ eventIndex: 0, selection: "Local" }],
        stake: 10,
        odds: 2.5,
        commission: 0,
        profit: 15,
        risk: -10,
        yield: 50,
        status: "PENDING",
        enhancedOdds: { originalOdds: 2 },
        participations: [
          {
            participationKey: "enhanced-odds-participation",
            kind: "REWARD_USAGE",
            rewardType: "ENHANCED_ODDS",
            contributesToTracking: true,
            usageTrackingId: "usage_tracking_enhanced_odds",
            rewardId: "reward_enhanced_odds",
          },
        ],
      },
    ],
    profit: 15,
    risk: -10,
    yield: 50,
  };
}
