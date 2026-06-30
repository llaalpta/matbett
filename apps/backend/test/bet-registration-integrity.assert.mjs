import assert from 'node:assert/strict';

import { prisma } from '../src/lib/prisma.ts';

const USER_ID = 'qa_bet_registration_integrity_user';
const ACCOUNT_ID = 'qa_bet_registration_integrity_account';
const PROMOTION_ID = 'qa_bet_registration_integrity_promotion';
const PHASE_ID = 'qa_bet_registration_integrity_phase';
const QUALIFY_REWARD_ID = 'qa_bet_registration_integrity_qualify_reward';
const USAGE_REWARD_ID = 'qa_bet_registration_integrity_usage_reward';
const USAGE_TRACKING_ID = 'qa_bet_registration_integrity_usage_tracking';
const QUALIFY_CONDITION_ID = 'qa_bet_registration_integrity_condition';
const BATCH_ID = 'qa_bet_registration_integrity_batch';
const BET_ID = 'qa_bet_registration_integrity_bet';

const timeframe = {
  mode: 'ABSOLUTE',
  start: '2026-01-01T00:00:00.000Z',
  end: '2026-12-31T23:59:59.000Z',
};

await cleanup();
await createFixtures();

try {
  await assertStandaloneBatchDoesNotPersistStrategyFields();
  await assertBatchStrategyChecks();
  await assertBetLegChecks();
  await assertParticipationChecks();
} finally {
  await cleanup();
}

async function cleanup() {
  await prisma.betRegistrationBatch.deleteMany({ where: { userId: USER_ID } });
  await prisma.promotion.deleteMany({ where: { userId: USER_ID } });
  await prisma.bookmakerAccount.deleteMany({ where: { userId: USER_ID } });
  await prisma.user.deleteMany({ where: { id: USER_ID } });
}

async function createFixtures() {
  await prisma.user.create({
    data: {
      id: USER_ID,
      email: 'qa-bet-registration-integrity@example.test',
      hashedPassword: 'qa-test',
      name: 'QA Bet Registration Integrity',
    },
  });

  await prisma.bookmakerAccount.create({
    data: {
      id: ACCOUNT_ID,
      userId: USER_ID,
      bookmaker: 'QA Integrity Bookmaker',
      accountType: 'SPORTSBOOK',
      accountIdentifier: 'primary',
      realBalance: 1000,
    },
  });

  await prisma.promotion.create({
    data: {
      id: PROMOTION_ID,
      userId: USER_ID,
      name: 'QA Bet Registration Integrity Promotion',
      bookmaker: 'QA Integrity Bookmaker',
      bookmakerAccountId: ACCOUNT_ID,
      status: 'ACTIVE',
      timeframe,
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
      timeframe,
      activationMethod: 'AUTOMATIC',
    },
  });

  await prisma.reward.createMany({
    data: [
      {
        id: QUALIFY_REWARD_ID,
        promotionId: PROMOTION_ID,
        phaseId: PHASE_ID,
        type: 'FREEBET',
        value: 25,
        valueType: 'FIXED',
        activationMethod: 'AUTOMATIC',
        claimMethod: 'AUTOMATIC',
        status: 'QUALIFYING',
      },
      {
        id: USAGE_REWARD_ID,
        promotionId: PROMOTION_ID,
        phaseId: PHASE_ID,
        type: 'FREEBET',
        value: 25,
        valueType: 'FIXED',
        activationMethod: 'AUTOMATIC',
        claimMethod: 'AUTOMATIC',
        status: 'RECEIVED',
        usageConditions: {
          type: 'FREEBET',
          timeframe,
          stakeNotReturned: true,
          mustUseComplete: true,
        },
      },
    ],
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: USAGE_TRACKING_ID,
      rewardId: USAGE_REWARD_ID,
      type: 'FREEBET',
      balance: 0,
      usageData: {
        type: 'FREEBET',
        totalUsed: 0,
        remainingBalance: 25,
      },
    },
  });

  await prisma.rewardQualifyCondition.create({
    data: {
      id: QUALIFY_CONDITION_ID,
      promotionId: PROMOTION_ID,
      type: 'BET',
      status: 'ACTIVE',
      priority: 0,
      balance: 0,
      timeframe,
      conditions: {
        type: 'BET',
        requiredBets: 1,
      },
    },
  });

  await prisma.betRegistrationBatch.create({
    data: {
      id: BATCH_ID,
      userId: USER_ID,
      strategyKind: 'HEDGE',
      strategyType: 'MATCHED_BETTING',
      lineMode: 'SINGLE',
      mode: 'STANDARD',
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      events: [],
      profit: 0,
      risk: 0,
      yield: 0,
    },
  });

  await prisma.bet.create({
    data: {
      id: BET_ID,
      batchId: BATCH_ID,
      userId: USER_ID,
      bookmakerAccountId: ACCOUNT_ID,
      legRole: 'MAIN',
      legOrder: 0,
      selections: [{ eventIndex: 0, selection: 'QA Selection' }],
      odds: 2,
      stake: 10,
      commission: 0,
      status: 'PENDING',
      profit: 10,
      risk: -10,
      yield: 100,
      placedAt: new Date('2026-06-30T10:00:00.000Z'),
    },
  });
}

async function assertStandaloneBatchDoesNotPersistStrategyFields() {
  const created = await prisma.betRegistrationBatch.create({
    data: {
      id: 'qa_bet_registration_integrity_none_batch',
      userId: USER_ID,
      strategyKind: 'NONE',
      strategyType: null,
      lineMode: null,
      mode: null,
      dutchingOptionsCount: null,
      hedgeAdjustmentType: null,
      scenarioId: null,
      calculationParticipationId: null,
      events: [],
      profit: 0,
      risk: 0,
      yield: 0,
    },
  });

  assert.equal(created.lineMode, null);
}

async function assertBatchStrategyChecks() {
  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_registration_batches"
          ("id", "userId", "strategyKind", "lineMode", "events", "profit", "risk", "yield", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_none_shape', ${USER_ID}, 'NONE', 'SINGLE', '[]'::jsonb, 0, 0, 0, NOW(), NOW())
      `,
    'bet_registration_batches_none_shape_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_registration_batches"
          ("id", "userId", "strategyKind", "strategyType", "lineMode", "mode", "events", "profit", "risk", "yield", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_hedge_shape', ${USER_ID}, 'HEDGE', 'MATCHED_BETTING', 'SINGLE', 'STANDARD', '[]'::jsonb, 0, 0, 0, NOW(), NOW())
      `,
    'bet_registration_batches_hedge_shape_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_registration_batches"
          ("id", "userId", "strategyKind", "strategyType", "lineMode", "mode", "scenarioId", "events", "profit", "risk", "yield", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_dutching_shape', ${USER_ID}, 'HEDGE', 'DUTCHING', 'SINGLE', 'STANDARD', 'SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO', '[]'::jsonb, 0, 0, 0, NOW(), NOW())
      `,
    'bet_registration_batches_strategy_matrix_check'
  );
}

async function assertBetLegChecks() {
  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bets"
          ("id", "batchId", "bookmakerAccountId", "legRole", "legOrder", "selections", "odds", "stake", "commission", "status", "profit", "risk", "yield", "userId", "placedAt", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_leg_role', ${BATCH_ID}, ${ACCOUNT_ID}, 'BAD_ROLE', 1, '[{"eventIndex":0,"selection":"QA"}]'::jsonb, 2, 10, 0, 'PENDING', 10, -10, 100, ${USER_ID}, NOW(), NOW(), NOW())
      `,
    'bets_leg_role_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bets"
          ("id", "batchId", "bookmakerAccountId", "legRole", "legOrder", "selections", "odds", "stake", "commission", "status", "profit", "risk", "yield", "userId", "placedAt", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_leg_order', ${BATCH_ID}, ${ACCOUNT_ID}, 'HEDGE1', -1, '[{"eventIndex":0,"selection":"QA"}]'::jsonb, 2, 10, 0, 'PENDING', 10, -10, 100, ${USER_ID}, NOW(), NOW(), NOW())
      `,
    'bets_leg_order_check'
  );
}

async function assertParticipationChecks() {
  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_participations"
          ("id", "kind", "batchId", "betId", "promotionId", "phaseId", "rewardIds", "calculationRewardId", "rewardType", "qualifyConditionId", "contributesToTracking", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_kind', 'BAD_KIND', ${BATCH_ID}, ${BET_ID}, ${PROMOTION_ID}, ${PHASE_ID}, ARRAY[${QUALIFY_REWARD_ID}], ${QUALIFY_REWARD_ID}, 'FREEBET', ${QUALIFY_CONDITION_ID}, true, NOW(), NOW())
      `,
    'bet_participations_kind_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_participations"
          ("id", "kind", "batchId", "betId", "promotionId", "phaseId", "rewardId", "rewardType", "contributesToTracking", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_reward_usage_missing_tracking', 'REWARD_USAGE', ${BATCH_ID}, ${BET_ID}, ${PROMOTION_ID}, ${PHASE_ID}, ${USAGE_REWARD_ID}, 'FREEBET', true, NOW(), NOW())
      `,
    'bet_participations_reward_usage_shape_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_participations"
          ("id", "kind", "batchId", "betId", "promotionId", "phaseId", "rewardId", "rewardType", "usageTrackingId", "contributesToTracking", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_casino_spins_usage', 'REWARD_USAGE', ${BATCH_ID}, ${BET_ID}, ${PROMOTION_ID}, ${PHASE_ID}, ${USAGE_REWARD_ID}, 'CASINO_SPINS', ${USAGE_TRACKING_ID}, true, NOW(), NOW())
      `,
    'bet_participations_reward_usage_shape_check'
  );

  await assertConstraintRejects(
    () =>
      prisma.$executeRaw`
        INSERT INTO "bet_participations"
          ("id", "kind", "batchId", "betId", "promotionId", "phaseId", "rewardId", "rewardIds", "calculationRewardId", "rewardType", "qualifyConditionId", "contributesToTracking", "createdAt", "updatedAt")
        VALUES
          ('qa_integrity_invalid_qualify_tracking_shape', 'QUALIFY_TRACKING', ${BATCH_ID}, ${BET_ID}, ${PROMOTION_ID}, ${PHASE_ID}, ${USAGE_REWARD_ID}, ARRAY[${QUALIFY_REWARD_ID}], ${QUALIFY_REWARD_ID}, 'FREEBET', ${QUALIFY_CONDITION_ID}, true, NOW(), NOW())
      `,
    'bet_participations_qualify_tracking_shape_check'
  );
}

async function assertConstraintRejects(operation, constraintName) {
  await assert.rejects(operation, (error) => {
    const message = String(error?.message ?? '');
    return message.includes(constraintName) || message.includes('violates check constraint');
  });
}
