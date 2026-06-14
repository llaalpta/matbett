import assert from "node:assert/strict";

import {
  BetBatchListInputSchema,
  BetListInputSchema,
  calculateSingleMatchedBettingScenario,
  type SingleMatchedBettingCalculatedScenarioId,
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
  scenarioId: SingleMatchedBettingCalculatedScenarioId;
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

for (const expectation of scenarioExpectations) {
  const result = calculateSingleMatchedBettingScenario({
    ...baseInput,
    scenarioId: expectation.scenarioId,
  });

  assert.equal(result.hedge1.stake, expectation.hedgeStake);
  assert.equal(
    result.outcomes.totals.guaranteedBalance,
    expectation.guaranteedBalance,
  );
}
