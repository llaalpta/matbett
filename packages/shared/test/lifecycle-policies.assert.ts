import assert from "node:assert/strict";

import {
  getPhaseLifecyclePolicy,
  getPromotionLifecyclePolicy,
  getQualifyConditionLifecyclePolicy,
  getRewardLifecyclePolicy,
} from "../src/index.js";

type StatusOptionForAssert = {
  value: string;
  enabled: boolean;
  reasons: Array<{ code: string }>;
};

function statusOption(
  policy: { statusOptions: StatusOptionForAssert[] },
  value: string,
): StatusOptionForAssert {
  const option = policy.statusOptions.find((item) => item.value === value);
  assert.ok(option, `Expected status option ${value}`);
  return option;
}

function reasonCodes(reasons: Array<{ code: string }>) {
  return reasons.map((reason) => reason.code);
}

const emptyPromotionPolicy = getPromotionLifecyclePolicy({
  isPersisted: true,
  promotionStatus: "NOT_STARTED",
  phases: [],
});

assert.equal(statusOption(emptyPromotionPolicy, "ACTIVE").enabled, false);
assert.deepEqual(
  reasonCodes(statusOption(emptyPromotionPolicy, "ACTIVE").reasons),
  ["no_rewards", "no_open_phases"],
);

const closeBlockedPromotionPolicy = getPromotionLifecyclePolicy({
  isPersisted: true,
  promotionStatus: "ACTIVE",
  phases: [
    {
      phaseStatus: "ACTIVE",
      rewards: [
        { rewardStatus: "QUALIFYING", qualifyConditionStatuses: ["PENDING"] },
      ],
    },
  ],
});

assert.equal(closeBlockedPromotionPolicy.canEditStructure, true);
assert.equal(
  statusOption(closeBlockedPromotionPolicy, "COMPLETED").enabled,
  false,
);
assert.deepEqual(
  reasonCodes(statusOption(closeBlockedPromotionPolicy, "COMPLETED").reasons),
  ["open_phases_present"],
);

const expiredPromotionPolicy = getPromotionLifecyclePolicy({
  isPersisted: true,
  promotionStatus: "EXPIRED",
  phases: [],
});

assert.equal(expiredPromotionPolicy.canEditStructure, false);
assert.deepEqual(reasonCodes(expiredPromotionPolicy.structureReasons), [
  "promotion_not_open",
]);

const phaseWithoutRewardsPolicy = getPhaseLifecyclePolicy({
  isPersisted: true,
  promotionStatus: "ACTIVE",
  phaseStatus: "NOT_STARTED",
  rewards: [],
});

assert.equal(statusOption(phaseWithoutRewardsPolicy, "ACTIVE").enabled, false);
assert.deepEqual(
  reasonCodes(statusOption(phaseWithoutRewardsPolicy, "ACTIVE").reasons),
  ["no_rewards", "no_open_rewards"],
);

const completedPhasePolicy = getPhaseLifecyclePolicy({
  isPersisted: true,
  promotionStatus: "ACTIVE",
  phaseStatus: "COMPLETED",
  rewards: [],
});

assert.equal(completedPhasePolicy.canEditStructure, false);
assert.deepEqual(reasonCodes(completedPhasePolicy.structureReasons), [
  "phase_not_open",
]);

const rewardPendingClaimPolicy = getRewardLifecyclePolicy({
  isPersisted: true,
  rewardType: "FREEBET",
  rewardStatus: "QUALIFYING",
  promotionStatus: "ACTIVE",
  phaseStatus: "ACTIVE",
  claimMethod: "AUTOMATIC",
  qualifyConditionStatuses: ["FULFILLED"],
});

assert.equal(
  statusOption(rewardPendingClaimPolicy, "PENDING_TO_CLAIM").enabled,
  false,
);
assert.deepEqual(
  reasonCodes(
    statusOption(rewardPendingClaimPolicy, "PENDING_TO_CLAIM").reasons,
  ),
  ["manual_claim_required"],
);

const rewardUsageBlockedPolicy = getRewardLifecyclePolicy({
  isPersisted: true,
  rewardType: "FREEBET",
  rewardStatus: "RECEIVED",
  promotionStatus: "ACTIVE",
  phaseStatus: "ACTIVE",
  qualifyConditionStatuses: ["FULFILLED"],
  usageAvailable: false,
});

assert.equal(rewardUsageBlockedPolicy.supportsBetUsage, true);
assert.equal(rewardUsageBlockedPolicy.betEntry.enabled, false);
assert.deepEqual(reasonCodes(rewardUsageBlockedPolicy.betEntry.reasons), [
  "reward_usage_unavailable",
]);

const rewardOutsideUsagePolicy = getRewardLifecyclePolicy({
  isPersisted: true,
  rewardType: "FREEBET",
  rewardStatus: "RECEIVED",
  promotionStatus: "ACTIVE",
  phaseStatus: "ACTIVE",
  qualifyConditionStatuses: ["FULFILLED"],
  usageTimeframeState: {
    state: "after_end",
    resolved: true,
    start: new Date("2026-05-01T00:00:00.000Z"),
    end: new Date("2026-05-31T23:59:59.000Z"),
  },
});

assert.equal(rewardOutsideUsagePolicy.betEntry.enabled, false);
assert.deepEqual(reasonCodes(rewardOutsideUsagePolicy.betEntry.reasons), [
  "outside_usage_timeframe",
]);
assert.deepEqual(reasonCodes(rewardOutsideUsagePolicy.warnings), [
  "outside_usage_timeframe",
]);

const newBetConditionPolicy = getQualifyConditionLifecyclePolicy({
  isPersisted: false,
  conditionType: "BET",
  conditionStatus: "PENDING",
  parents: [],
});

assert.equal(newBetConditionPolicy.supportsBetRegistration, true);
assert.equal(newBetConditionPolicy.betEntry.enabled, false);
assert.deepEqual(reasonCodes(newBetConditionPolicy.betEntry.reasons), [
  "condition_not_persisted",
  "missing_parent_context",
]);

const closedParentConditionPolicy = getQualifyConditionLifecyclePolicy({
  isPersisted: true,
  conditionType: "DEPOSIT",
  conditionStatus: "PENDING",
  parents: [
    {
      promotionStatus: "COMPLETED",
      phaseStatus: "COMPLETED",
      rewardStatus: "RECEIVED",
    },
  ],
});

assert.equal(closedParentConditionPolicy.supportsDepositRegistration, true);
assert.equal(closedParentConditionPolicy.depositEntry.enabled, false);
assert.deepEqual(reasonCodes(closedParentConditionPolicy.structureReasons), [
  "promotion_not_open",
  "phase_not_open",
  "reward_not_qualifying",
]);
assert.deepEqual(reasonCodes(closedParentConditionPolicy.statusReasons), [
  "promotion_not_open",
  "phase_not_open",
  "reward_not_qualifying",
]);
assert.deepEqual(
  reasonCodes(closedParentConditionPolicy.depositEntry.reasons),
  ["reward_not_qualifying", "promotion_not_active", "phase_not_active"],
);

const activeDepositConditionPolicy = getQualifyConditionLifecyclePolicy({
  isPersisted: true,
  conditionType: "DEPOSIT",
  conditionStatus: "QUALIFYING",
  parents: [
    {
      promotionStatus: "ACTIVE",
      phaseStatus: "ACTIVE",
      rewardStatus: "QUALIFYING",
    },
  ],
});

assert.equal(activeDepositConditionPolicy.canEditStructure, true);
assert.equal(activeDepositConditionPolicy.canEditStatus, true);
assert.equal(activeDepositConditionPolicy.depositEntry.enabled, true);
