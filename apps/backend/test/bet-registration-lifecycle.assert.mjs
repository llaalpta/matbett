import assert from 'node:assert/strict';

import { prisma } from '../src/lib/prisma.ts';
import { BetService } from '../src/services/bet.service.ts';

const service = new BetService();

const USER_ID = 'qa_bet_registration_lifecycle_user';
const ACCOUNT_ID = 'qa_bet_registration_lifecycle_account';
const OTHER_ACCOUNT_ID = 'qa_bet_registration_lifecycle_other_account';
const PROMOTION_ID = 'qa_bet_registration_lifecycle_promotion';
const PHASE_ID = 'qa_bet_registration_lifecycle_phase';
const QUALIFY_REWARD_ID = 'qa_bet_registration_lifecycle_qualify_reward';
const USAGE_REWARD_ID = 'qa_bet_registration_lifecycle_usage_reward';
const USAGE_TRACKING_ID = 'qa_bet_registration_lifecycle_usage_tracking';
const QUALIFY_CONDITION_ID = 'qa_bet_registration_lifecycle_condition';

const activeTimeframe = {
  mode: 'ABSOLUTE',
  start: '2026-01-01T00:00:00.000Z',
  end: '2026-12-31T23:59:59.000Z',
};

const expiredTimeframe = {
  mode: 'ABSOLUTE',
  start: '2025-01-01T00:00:00.000Z',
  end: '2025-12-31T23:59:59.000Z',
};

const placedAt = new Date('2026-06-20T12:00:00.000Z');
const eventDate = new Date('2026-06-30T20:00:00.000Z');

await cleanup();
await createFixtures();

try {
  await assertStandaloneBatchLifecycle();
  await assertQualifyTrackingRegistrationAndUpdate();
  await assertRewardUsageRegistrationAndDelete();
  await assertBackendBlocksInvalidContexts();
} finally {
  await cleanup();
}

async function cleanup() {
  await prisma.betRegistrationBatch.deleteMany({ where: { userId: USER_ID } });
  await prisma.deposit.deleteMany({ where: { userId: USER_ID } });
  await prisma.promotion.deleteMany({ where: { userId: USER_ID } });
  await prisma.bookmakerAccount.deleteMany({ where: { userId: USER_ID } });
  await prisma.user.deleteMany({ where: { id: USER_ID } });
}

async function createFixtures() {
  await prisma.user.create({
    data: {
      id: USER_ID,
      email: 'qa-bet-registration-lifecycle@example.test',
      hashedPassword: 'qa-test',
      name: 'QA Bet Registration Lifecycle',
    },
  });

  await prisma.bookmakerAccount.createMany({
    data: [
      {
        id: ACCOUNT_ID,
        userId: USER_ID,
        bookmaker: 'QA UI Review 2026-06-27',
        accountType: 'SPORTSBOOK',
        accountIdentifier: 'primary',
        realBalance: 1000,
      },
      {
        id: OTHER_ACCOUNT_ID,
        userId: USER_ID,
        bookmaker: 'QA UI Review 2026-06-27 Other',
        accountType: 'SPORTSBOOK',
        accountIdentifier: 'secondary',
        realBalance: 1000,
      },
    ],
  });

  await prisma.promotion.create({
    data: {
      id: PROMOTION_ID,
      userId: USER_ID,
      name: 'QA UI Review 2026-06-27 Bet Registration Promotion',
      bookmaker: 'QA UI Review 2026-06-27',
      bookmakerAccountId: ACCOUNT_ID,
      status: 'ACTIVE',
      timeframe: activeTimeframe,
      cardinality: 'SINGLE',
      activationMethod: 'AUTOMATIC',
    },
  });

  await prisma.phase.create({
    data: {
      id: PHASE_ID,
      promotionId: PROMOTION_ID,
      name: 'Fase 1',
      status: 'ACTIVE',
      timeframe: activeTimeframe,
      activationMethod: 'AUTOMATIC',
    },
  });

  await prisma.reward.create({
    data: {
      id: QUALIFY_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'FREEBET',
      value: 50,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'QUALIFYING',
      typeSpecificFields: { stakeNotReturned: true },
    },
  });

  await prisma.reward.create({
    data: {
      id: USAGE_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'FREEBET',
      value: 50,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      typeSpecificFields: { stakeNotReturned: true },
      usageConditions: freebetUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: USAGE_TRACKING_ID,
      rewardId: USAGE_REWARD_ID,
      type: 'FREEBET',
      balance: 0,
      usageData: freebetUsageData(),
    },
  });

  await prisma.rewardQualifyCondition.create({
    data: {
      id: QUALIFY_CONDITION_ID,
      promotionId: PROMOTION_ID,
      type: 'BET',
      description: 'QA bet condition',
      status: 'PENDING',
      priority: 1,
      balance: 0,
      timeframe: activeTimeframe,
      conditions: betQualifyConditions(),
      rewards: {
        connect: [{ id: QUALIFY_REWARD_ID }],
      },
    },
  });
}

async function assertStandaloneBatchLifecycle() {
  const created = await service.registerBetsBatch(USER_ID, standaloneBatchInput());

  assert.equal(created.strategy.kind, 'NONE');
  assert.equal(created.scenarioId, undefined);
  assert.equal(created.calculationParticipationId, undefined);
  assert.equal(created.legs.length, 1);
  assert.equal(created.legs[0].participations.length, 0);

  const stored = await prisma.betRegistrationBatch.findUniqueOrThrow({
    where: { id: created.id },
    include: { bets: { include: { participations: true } } },
  });
  assert.equal(stored.bets.length, 1);
  assert.equal(stored.bets[0].participations.length, 0);

  await service.deleteBatch(USER_ID, created.id);
  await assertBatchDeleted(created.id);
}

async function assertQualifyTrackingRegistrationAndUpdate() {
  const created = await service.registerBetsBatch(USER_ID, qualifyTrackingBatchInput());

  assert.equal(created.scenarioId, 'SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET');
  assert.ok(created.calculationParticipationId);

  const participation = await prisma.betParticipation.findUniqueOrThrow({
    where: { id: created.calculationParticipationId },
  });
  assert.equal(participation.kind, 'QUALIFY_TRACKING');
  assert.equal(participation.qualifyConditionId, QUALIFY_CONDITION_ID);
  assert.deepEqual(participation.rewardIds, [QUALIFY_REWARD_ID]);
  assert.equal(participation.calculationRewardId, QUALIFY_REWARD_ID);
  assert.equal(participation.contributesToTracking, true);

  await assertQualifyTracking({
    expectedBalance: 5,
    expectedAttempts: 1,
    expectedBetId: created.legs[0].id,
  });

  const updated = await service.updateBatch(
    USER_ID,
    created.id,
    qualifyTrackingBatchInput({
      existingMainBetId: created.legs[0].id,
      existingHedgeBetId: created.legs[1].id,
      targetParticipationId: created.calculationParticipationId,
      mainStake: 30,
      mainProfit: 48,
      mainRisk: -30,
      batchProfit: 10,
      batchRisk: -55,
      status: 'WON',
    })
  );

  assert.equal(updated.legs[0].stake, 30);
  assert.equal(updated.legs[0].status, 'WON');
  assert.equal(updated.calculationParticipationId, created.calculationParticipationId);

  await assertQualifyTracking({
    expectedBalance: 18,
    expectedAttempts: 1,
    expectedBetId: created.legs[0].id,
  });

  await service.deleteBatch(USER_ID, created.id);
  await assertQualifyTracking({
    expectedBalance: 0,
    expectedAttempts: 0,
    expectedBetId: undefined,
  });
}

async function assertRewardUsageRegistrationAndDelete() {
  const created = await service.registerBetsBatch(USER_ID, rewardUsageBatchInput());

  assert.equal(created.scenarioId, 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET');
  assert.ok(created.calculationParticipationId);

  const participation = await prisma.betParticipation.findUniqueOrThrow({
    where: { id: created.calculationParticipationId },
  });
  assert.equal(participation.kind, 'REWARD_USAGE');
  assert.equal(participation.rewardId, USAGE_REWARD_ID);
  assert.equal(participation.usageTrackingId, USAGE_TRACKING_ID);
  assert.equal(participation.contributesToTracking, true);
  assert.equal(participation.stakeAmount, 25);

  await assertUsageTracking({
    expectedTotalUsed: 25,
    expectedRemainingBalance: 25,
    expectedBalance: 20,
  });

  await service.deleteBatch(USER_ID, created.id);
  await assertBatchDeleted(created.id);
  await assertUsageTracking({
    expectedTotalUsed: 0,
    expectedRemainingBalance: 50,
    expectedBalance: 0,
  });
}

async function assertBackendBlocksInvalidContexts() {
  await assert.rejects(
    () =>
      service.registerBetsBatch(
        USER_ID,
        qualifyTrackingBatchInput({ accountId: OTHER_ACCOUNT_ID })
      ),
    /qualify condition promotion account does not match/
  );

  await prisma.rewardQualifyCondition.update({
    where: { id: QUALIFY_CONDITION_ID },
    data: { status: 'FULFILLED' },
  });
  await assert.rejects(
    () => service.registerBetsBatch(USER_ID, qualifyTrackingBatchInput()),
    /outside PENDING or QUALIFYING status/
  );
  await prisma.rewardQualifyCondition.update({
    where: { id: QUALIFY_CONDITION_ID },
    data: { status: 'PENDING' },
  });

  await assert.rejects(
    () =>
      service.registerBetsBatch(USER_ID, rewardUsageBatchInput({ accountId: OTHER_ACCOUNT_ID })),
    /reward promotion account does not match/
  );

  await prisma.reward.update({
    where: { id: USAGE_REWARD_ID },
    data: { status: 'USED' },
  });
  await assert.rejects(
    () => service.registerBetsBatch(USER_ID, rewardUsageBatchInput()),
    /reward is not in RECEIVED or IN_USE status/
  );
  await prisma.reward.update({
    where: { id: USAGE_REWARD_ID },
    data: { status: 'RECEIVED' },
  });

  await prisma.rewardUsageTracking.update({
    where: { id: USAGE_TRACKING_ID },
    data: {
      usageData: freebetUsageData({
        totalUsed: 50,
        remainingBalance: 0,
      }),
    },
  });
  await assert.rejects(
    () => service.registerBetsBatch(USER_ID, rewardUsageBatchInput()),
    /no remaining usage available/
  );
  await prisma.rewardUsageTracking.update({
    where: { id: USAGE_TRACKING_ID },
    data: { usageData: freebetUsageData() },
  });

  await prisma.reward.update({
    where: { id: USAGE_REWARD_ID },
    data: { usageConditions: freebetUsageConditions(expiredTimeframe) },
  });
  await assert.rejects(
    () => service.registerBetsBatch(USER_ID, rewardUsageBatchInput()),
    /usage period has ended/
  );
  await prisma.reward.update({
    where: { id: USAGE_REWARD_ID },
    data: { usageConditions: freebetUsageConditions(activeTimeframe) },
  });

  await assert.rejects(
    () =>
      service.registerBetsBatch(USER_ID, rewardUsageBatchInput({ contributesToTracking: false })),
    /Cada objetivo de tracking debe tener exactamente una participacion/
  );
}

function standaloneBatchInput() {
  return {
    operation: { lineMode: 'SINGLE' },
    strategy: { kind: 'NONE' },
    calculation: {},
    events: [baseEvent()],
    legs: [
      {
        legOrder: 0,
        bookmakerAccountId: ACCOUNT_ID,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        odds: 2.1,
        stake: 10,
        commission: 0,
        profit: 11,
        risk: -10,
        yield: 10,
        status: 'PENDING',
        placedAt,
        participations: [],
      },
    ],
    profit: 11,
    risk: -10,
    yield: 10,
  };
}

function qualifyTrackingBatchInput({
  accountId = ACCOUNT_ID,
  existingMainBetId,
  existingHedgeBetId,
  targetParticipationId,
  mainStake = 25,
  mainProfit = 30,
  mainRisk = -25,
  hedgeStake = 24,
  hedgeProfit = 20,
  hedgeRisk = -40,
  batchProfit = 5,
  batchRisk = -65,
  status = 'PENDING',
} = {}) {
  return {
    operation: { lineMode: 'SINGLE' },
    strategy: {
      kind: 'HEDGE',
      strategyType: 'MATCHED_BETTING',
      lineMode: 'SINGLE',
      mode: 'STANDARD',
    },
    calculation: {
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET',
      target: targetParticipationId
        ? { participationId: targetParticipationId }
        : { participationKey: 'qualify-main' },
    },
    events: [baseEvent()],
    legs: [
      {
        ...(existingMainBetId ? { betId: existingMainBetId } : {}),
        legRole: 'MAIN',
        legOrder: 0,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        odds: 2.2,
        stake: mainStake,
        commission: 0,
        profit: mainProfit,
        risk: mainRisk,
        yield: 20,
        status,
        placedAt,
        participations: [
          {
            participationKey: targetParticipationId
              ? `persisted:${targetParticipationId}`
              : 'qualify-main',
            kind: 'QUALIFY_TRACKING',
            rewardType: 'FREEBET',
            contributesToTracking: true,
            qualifyConditionId: QUALIFY_CONDITION_ID,
            rewardIds: [QUALIFY_REWARD_ID],
            calculationRewardId: QUALIFY_REWARD_ID,
          },
        ],
      },
      {
        ...(existingHedgeBetId ? { betId: existingHedgeBetId } : {}),
        legRole: 'HEDGE1',
        legOrder: 1,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Visitante' }],
        odds: 2.4,
        stake: hedgeStake,
        commission: 2,
        profit: hedgeProfit,
        risk: hedgeRisk,
        yield: -20,
        status,
        placedAt,
        participations: [],
      },
    ],
    profit: batchProfit,
    risk: batchRisk,
    yield: 7.69,
  };
}

function rewardUsageBatchInput({ accountId = ACCOUNT_ID, contributesToTracking = true } = {}) {
  return {
    operation: { lineMode: 'SINGLE' },
    strategy: {
      kind: 'HEDGE',
      strategyType: 'MATCHED_BETTING',
      lineMode: 'SINGLE',
      mode: 'STANDARD',
    },
    calculation: {
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET',
      target: { participationKey: 'usage-main' },
    },
    events: [baseEvent()],
    legs: [
      {
        legRole: 'MAIN',
        legOrder: 0,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        odds: 2.8,
        stake: 25,
        commission: 0,
        profit: 45,
        risk: -25,
        yield: 80,
        status: 'PENDING',
        placedAt,
        participations: [
          {
            participationKey: 'usage-main',
            kind: 'REWARD_USAGE',
            rewardType: 'FREEBET',
            contributesToTracking,
            usageTrackingId: USAGE_TRACKING_ID,
            rewardId: USAGE_REWARD_ID,
          },
        ],
      },
      {
        legRole: 'HEDGE1',
        legOrder: 1,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Visitante' }],
        odds: 2.4,
        stake: 24,
        commission: 2,
        profit: 20,
        risk: -40,
        yield: -20,
        status: 'PENDING',
        placedAt,
        participations: [],
      },
    ],
    profit: 20,
    risk: -65,
    yield: 30.77,
  };
}

function baseEvent() {
  return {
    eventName: 'QA UI Review 2026-06-27 Match',
    marketName: '1x2',
    eventOptions: 'TWO_OPTIONS',
    eventDate,
  };
}

function betQualifyConditions() {
  return {
    contributesToRewardValue: false,
    targetStake: 20,
    allowRetries: true,
    requiredBetOutcome: 'ANY',
    allowMultipleBets: false,
  };
}

function freebetUsageConditions(timeframe) {
  return {
    type: 'FREEBET',
    timeframe,
    mustUseComplete: true,
    voidConsumesBalance: true,
    allowMultipleBets: false,
  };
}

function freebetUsageData(overrides = {}) {
  return {
    type: 'FREEBET',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    totalUsed: 0,
    remainingBalance: 50,
    ...overrides,
  };
}

async function assertQualifyTracking({ expectedBalance, expectedAttempts, expectedBetId }) {
  const condition = await prisma.rewardQualifyCondition.findUniqueOrThrow({
    where: { id: QUALIFY_CONDITION_ID },
  });

  assert.equal(condition.balance, expectedBalance);
  assert.equal(condition.trackingData?.type, 'BET');
  assert.equal(condition.trackingData?.currentAttempts, expectedAttempts);
  assert.equal(condition.trackingData?.successfulBetId, expectedBetId);
}

async function assertUsageTracking({
  expectedTotalUsed,
  expectedRemainingBalance,
  expectedBalance,
}) {
  const usageTracking = await prisma.rewardUsageTracking.findUniqueOrThrow({
    where: { id: USAGE_TRACKING_ID },
  });

  assert.equal(usageTracking.balance, expectedBalance);
  assert.equal(usageTracking.usageData?.type, 'FREEBET');
  assert.equal(usageTracking.usageData?.totalUsed, expectedTotalUsed);
  assert.equal(usageTracking.usageData?.remainingBalance, expectedRemainingBalance);
}

async function assertBatchDeleted(batchId) {
  const [batchCount, betCount, participationCount] = await Promise.all([
    prisma.betRegistrationBatch.count({ where: { id: batchId } }),
    prisma.bet.count({ where: { batchId } }),
    prisma.betParticipation.count({ where: { batchId } }),
  ]);

  assert.equal(batchCount, 0);
  assert.equal(betCount, 0);
  assert.equal(participationCount, 0);
}
