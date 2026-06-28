import assert from 'node:assert/strict';

import { prisma } from '../src/lib/prisma.ts';
import { PromotionService } from '../src/services/promotion.service.ts';
import { QualifyConditionService } from '../src/services/qualify-condition.service.ts';
import { RewardService } from '../src/services/reward.service.ts';

const promotionService = new PromotionService();
const rewardService = new RewardService();
const qualifyConditionService = new QualifyConditionService();

const USER_ID = 'qa_promotional_read_models_user';
const ACCOUNT_ID = 'qa_promotional_read_models_account';
const PROMOTION_ID = 'qa_promotional_read_models_promotion';
const PHASE_ID = 'qa_promotional_read_models_phase';
const QUALIFY_REWARD_ID = 'qa_promotional_read_models_qualify_reward';
const USAGE_REWARD_ID = 'qa_promotional_read_models_usage_reward';
const EMPTY_REWARD_ID = 'qa_promotional_read_models_empty_reward';
const USAGE_TRACKING_ID = 'qa_promotional_read_models_usage_tracking';
const DEPOSIT_CONDITION_ID = 'qa_promotional_read_models_deposit_condition';
const BET_CONDITION_ID = 'qa_promotional_read_models_bet_condition';
const DEPOSIT_ID = 'qa_promotional_read_models_deposit';
const QUALIFY_BATCH_ID = 'qa_promotional_read_models_qualify_batch';
const QUALIFY_BET_ID = 'qa_promotional_read_models_qualify_bet';
const QUALIFY_PARTICIPATION_ID = 'qa_promotional_read_models_qualify_participation';
const USAGE_BATCH_ID = 'qa_promotional_read_models_usage_batch';
const USAGE_BET_ID = 'qa_promotional_read_models_usage_bet';
const USAGE_PARTICIPATION_ID = 'qa_promotional_read_models_usage_participation';

const activeTimeframe = {
  mode: 'ABSOLUTE',
  start: '2026-01-01T00:00:00.000Z',
  end: '2026-12-31T23:59:59.000Z',
};

const eventDate = '2026-06-28T20:00:00.000Z';
const placedAt = new Date('2026-06-20T12:00:00.000Z');
const depositedAt = new Date('2026-06-18T09:30:00.000Z');

await cleanup();
await createFixtures();

try {
  await assertPromotionReadModels();
  await assertRewardReadModels();
  await assertQualifyConditionReadModels();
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
      email: 'qa-promotional-read-models@example.test',
      hashedPassword: 'qa-test',
      name: 'QA Promotional Read Models',
    },
  });

  await prisma.bookmakerAccount.create({
    data: {
      id: ACCOUNT_ID,
      userId: USER_ID,
      bookmaker: 'QA UI Review 2026-06-28',
      accountType: 'SPORTSBOOK',
      accountIdentifier: 'read-models',
      realBalance: 1000,
    },
  });

  await prisma.promotion.create({
    data: {
      id: PROMOTION_ID,
      userId: USER_ID,
      name: 'QA UI Review 2026-06-28 Read Models Promotion',
      bookmaker: 'QA UI Review 2026-06-28',
      bookmakerAccountId: ACCOUNT_ID,
      status: 'ACTIVE',
      timeframe: activeTimeframe,
      cardinality: 'SINGLE',
      activationMethod: 'AUTOMATIC',
      totalBalance: -25,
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
      totalBalance: -25,
    },
  });

  await prisma.reward.createMany({
    data: [
      {
        id: QUALIFY_REWARD_ID,
        promotionId: PROMOTION_ID,
        phaseId: PHASE_ID,
        type: 'FREEBET',
        value: 50,
        valueType: 'FIXED',
        activationMethod: 'AUTOMATIC',
        claimMethod: 'AUTOMATIC',
        status: 'QUALIFYING',
        totalBalance: -40,
        typeSpecificFields: { stakeNotReturned: true },
        usageConditions: freebetUsageConditions(),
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
        totalBalance: 15,
        typeSpecificFields: { stakeNotReturned: true },
        usageConditions: freebetUsageConditions(),
      },
      {
        id: EMPTY_REWARD_ID,
        promotionId: PROMOTION_ID,
        phaseId: PHASE_ID,
        type: 'FREEBET',
        value: 10,
        valueType: 'FIXED',
        activationMethod: 'AUTOMATIC',
        claimMethod: 'AUTOMATIC',
        status: 'QUALIFYING',
        totalBalance: 0,
        typeSpecificFields: { stakeNotReturned: true },
        usageConditions: freebetUsageConditions(),
      },
    ],
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: USAGE_TRACKING_ID,
      rewardId: USAGE_REWARD_ID,
      type: 'FREEBET',
      balance: 15,
      usageData: {
        type: 'FREEBET',
        totalUsed: 25,
        remainingBalance: 0,
        totalRisk: -25,
        totalProfit: 15,
        balance: 15,
        yield: 60,
      },
    },
  });

  await prisma.rewardQualifyCondition.create({
    data: {
      id: DEPOSIT_CONDITION_ID,
      promotionId: PROMOTION_ID,
      type: 'DEPOSIT',
      description: 'QA deposit condition',
      status: 'FULFILLED',
      priority: 1,
      balance: 40,
      timeframe: activeTimeframe,
      conditions: {
        contributesToRewardValue: true,
        minAmount: 40,
        bonusPercentage: 100,
        maxBonusAmount: 40,
        depositCode: 'QA-DEP',
      },
      trackingData: {
        type: 'DEPOSIT',
        qualifyingDepositId: DEPOSIT_ID,
        participatingDeposits: [
          {
            depositId: DEPOSIT_ID,
            amount: 40,
            code: 'QA-DEP',
            depositedAt: depositedAt.toISOString(),
          },
        ],
        totalDepositedAmount: 40,
        totalRisk: 0,
        totalProfit: 40,
        balance: 40,
        yield: 0,
      },
      rewards: {
        connect: [{ id: QUALIFY_REWARD_ID }],
      },
    },
  });

  await prisma.rewardQualifyCondition.create({
    data: {
      id: BET_CONDITION_ID,
      promotionId: PROMOTION_ID,
      type: 'BET',
      description: 'QA bet condition',
      status: 'QUALIFYING',
      priority: 2,
      balance: -40,
      timeframe: activeTimeframe,
      conditions: {
        contributesToRewardValue: false,
        allowRetries: true,
        maxAttempts: 3,
        requiredBetOutcome: 'ANY',
        targetStake: 40,
      },
      trackingData: {
        type: 'BET',
        currentAttempts: 1,
        attemptedBets: [
          {
            betId: QUALIFY_BET_ID,
            batchId: QUALIFY_BATCH_ID,
            stake: 40,
            odds: 2,
            profit: 40,
            risk: -40,
            yield: 100,
            status: 'LOST',
            legRole: 'MAIN',
            placedAt: placedAt.toISOString(),
          },
        ],
        totalRisk: -40,
        totalProfit: 0,
        balance: -40,
        yield: -100,
      },
      rewards: {
        connect: [{ id: QUALIFY_REWARD_ID }],
      },
    },
  });

  await prisma.deposit.create({
    data: {
      id: DEPOSIT_ID,
      userId: USER_ID,
      bookmaker: 'QA UI Review 2026-06-28',
      bookmakerAccountId: ACCOUNT_ID,
      amount: 40,
      code: 'QA-DEP',
      date: depositedAt,
      participations: {
        create: {
          role: 'QUALIFY_TRACKING',
          promotionId: PROMOTION_ID,
          phaseId: PHASE_ID,
          rewardId: QUALIFY_REWARD_ID,
          qualifyConditionId: DEPOSIT_CONDITION_ID,
          countsAsQualification: true,
        },
      },
    },
  });

  await createQualifyTrackingBatch();
  await createRewardUsageBatch();
}

async function createQualifyTrackingBatch() {
  await prisma.betRegistrationBatch.create({
    data: {
      id: QUALIFY_BATCH_ID,
      userId: USER_ID,
      strategyKind: 'HEDGE',
      strategyType: 'MATCHED_BETTING',
      lineMode: 'SINGLE',
      mode: 'STANDARD',
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET',
      events: [batchEvent()],
      profit: 0,
      risk: -40,
      yield: -100,
      bets: {
        create: {
          id: QUALIFY_BET_ID,
          userId: USER_ID,
          bookmakerAccountId: ACCOUNT_ID,
          legRole: 'MAIN',
          legOrder: 0,
          selections: [{ eventIndex: 0, selection: 'Local', odds: 2 }],
          odds: 2,
          stake: 40,
          commission: 0,
          status: 'LOST',
          profit: 40,
          risk: -40,
          yield: 100,
          placedAt,
        },
      },
    },
  });

  await prisma.betParticipation.create({
    data: {
      id: QUALIFY_PARTICIPATION_ID,
      betId: QUALIFY_BET_ID,
      batchId: QUALIFY_BATCH_ID,
      kind: 'QUALIFY_TRACKING',
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      rewardIds: [QUALIFY_REWARD_ID],
      calculationRewardId: QUALIFY_REWARD_ID,
      rewardType: 'FREEBET',
      qualifyConditionId: BET_CONDITION_ID,
      contributesToTracking: true,
    },
  });

  await prisma.betRegistrationBatch.update({
    where: { id: QUALIFY_BATCH_ID },
    data: { calculationParticipationId: QUALIFY_PARTICIPATION_ID },
  });
}

async function createRewardUsageBatch() {
  await prisma.betRegistrationBatch.create({
    data: {
      id: USAGE_BATCH_ID,
      userId: USER_ID,
      strategyKind: 'HEDGE',
      strategyType: 'MATCHED_BETTING',
      lineMode: 'SINGLE',
      mode: 'STANDARD',
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET',
      events: [batchEvent()],
      profit: 15,
      risk: -25,
      yield: 60,
      bets: {
        create: {
          id: USAGE_BET_ID,
          userId: USER_ID,
          bookmakerAccountId: ACCOUNT_ID,
          legRole: 'MAIN',
          legOrder: 0,
          selections: [{ eventIndex: 0, selection: 'Visitante', odds: 2.2 }],
          odds: 2.2,
          stake: 25,
          commission: 0,
          status: 'WON',
          profit: 15,
          risk: -25,
          yield: 60,
          placedAt,
        },
      },
    },
  });

  await prisma.betParticipation.create({
    data: {
      id: USAGE_PARTICIPATION_ID,
      betId: USAGE_BET_ID,
      batchId: USAGE_BATCH_ID,
      kind: 'REWARD_USAGE',
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      rewardId: USAGE_REWARD_ID,
      rewardType: 'FREEBET',
      usageTrackingId: USAGE_TRACKING_ID,
      contributesToTracking: true,
      stakeAmount: 25,
    },
  });

  await prisma.betRegistrationBatch.update({
    where: { id: USAGE_BATCH_ID },
    data: { calculationParticipationId: USAGE_PARTICIPATION_ID },
  });
}

async function assertPromotionReadModels() {
  const list = await promotionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    globalFilter: 'Read Models',
  });
  assert.equal(list.meta.rowCount, 1);

  const promotion = list.data[0];
  assert.equal(promotion.id, PROMOTION_ID);
  assert.equal(promotion.totalLegs, 2);
  assert.equal(promotion.totalDeposits, 1);
  assert.equal(promotion.totalStake, 40);
  assert.equal(promotion.totalBalance, -25);
  assert.equal(promotion.aggregateYield, -62.5);
  assert.equal(promotion.availableQualifyConditions.length, 2);

  const phase = promotion.phases[0];
  assert.equal(phase.totalBalance, -25);

  const qualifyReward = phase.rewards.find((reward) => reward.id === QUALIFY_REWARD_ID);
  assert.ok(qualifyReward);
  assert.equal(qualifyReward.totalStake, 40);
  assert.equal(qualifyReward.aggregateYield, -100);
  assert.equal(qualifyReward.qualifyConditions.length, 2);

  const usageReward = phase.rewards.find((reward) => reward.id === USAGE_REWARD_ID);
  assert.ok(usageReward);
  assert.equal(usageReward.totalStake, 0);
  assert.equal(usageReward.aggregateYield, 0);

  const detail = await promotionService.getById(USER_ID, PROMOTION_ID);
  assert.ok(detail);
  assert.equal(detail.id, PROMOTION_ID);
  assert.equal(detail.phases[0].rewards.length, 3);
}

async function assertRewardReadModels() {
  const list = await rewardService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    promotionId: PROMOTION_ID,
    sorting: [{ id: 'createdAt', desc: false }],
  });

  assert.equal(list.meta.rowCount, 3);

  const qualifyReward = list.data.find((reward) => reward.id === QUALIFY_REWARD_ID);
  assert.ok(qualifyReward);
  assert.deepEqual(qualifyReward.relatedTrackingCounts, {
    relatedBets: 1,
    relatedDeposits: 1,
    total: 2,
  });

  const usageReward = list.data.find((reward) => reward.id === USAGE_REWARD_ID);
  assert.ok(usageReward);
  assert.deepEqual(usageReward.relatedTrackingCounts, {
    relatedBets: 1,
    relatedDeposits: 0,
    total: 1,
  });

  const emptyReward = list.data.find((reward) => reward.id === EMPTY_REWARD_ID);
  assert.ok(emptyReward);
  assert.deepEqual(emptyReward.relatedTrackingCounts, {
    relatedBets: 0,
    relatedDeposits: 0,
    total: 0,
  });

  const detail = await rewardService.getById(USER_ID, QUALIFY_REWARD_ID);
  assert.ok(detail);
  assert.deepEqual(detail.relatedTrackingCounts, {
    relatedBets: 1,
    relatedDeposits: 1,
    total: 2,
  });

  const qualifyTracking = await rewardService.getRelatedTracking(USER_ID, QUALIFY_REWARD_ID);
  assert.equal(qualifyTracking.relatedBets.length, 1);
  assert.equal(qualifyTracking.relatedBets[0].bet.id, QUALIFY_BET_ID);
  assert.equal(qualifyTracking.relatedBets[0].context.role, 'QUALIFY_TRACKING');
  assert.equal(qualifyTracking.relatedBets[0].context.qualifyConditionId, BET_CONDITION_ID);
  assert.equal(qualifyTracking.relatedBets[0].context.qualifyConditionType, 'BET');
  assert.equal(qualifyTracking.relatedDeposits.length, 1);
  assert.equal(qualifyTracking.relatedDeposits[0].deposit.id, DEPOSIT_ID);
  assert.equal(qualifyTracking.relatedDeposits[0].context.qualifyConditionId, DEPOSIT_CONDITION_ID);

  const usageTracking = await rewardService.getRelatedTracking(USER_ID, USAGE_REWARD_ID);
  assert.equal(usageTracking.relatedBets.length, 1);
  assert.equal(usageTracking.relatedBets[0].bet.id, USAGE_BET_ID);
  assert.equal(usageTracking.relatedBets[0].context.role, 'USAGE');
  assert.equal(usageTracking.relatedDeposits.length, 0);

  const emptyTracking = await rewardService.getRelatedTracking(USER_ID, EMPTY_REWARD_ID);
  assert.equal(emptyTracking.relatedBets.length, 0);
  assert.equal(emptyTracking.relatedDeposits.length, 0);
}

async function assertQualifyConditionReadModels() {
  const list = await qualifyConditionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    promotionId: PROMOTION_ID,
    sorting: [{ id: 'createdAt', desc: false }],
  });

  assert.equal(list.meta.rowCount, 2);

  const depositCondition = list.data.find((condition) => condition.id === DEPOSIT_CONDITION_ID);
  assert.ok(depositCondition);
  assert.equal(depositCondition.type, 'DEPOSIT');
  assert.deepEqual(depositCondition.trackingStats, {
    totalParticipations: 1,
    betParticipations: 0,
    depositParticipations: 1,
  });
  assert.deepEqual(depositCondition.trackingSummary, {
    current: 1,
    target: 1,
    label: '1/1 depósito',
  });

  const betCondition = list.data.find((condition) => condition.id === BET_CONDITION_ID);
  assert.ok(betCondition);
  assert.equal(betCondition.type, 'BET');
  assert.deepEqual(betCondition.trackingStats, {
    totalParticipations: 1,
    betParticipations: 1,
    depositParticipations: 0,
  });
  assert.deepEqual(betCondition.trackingSummary, {
    current: 1,
    target: 3,
    label: '1/3 intentos',
  });

  const rewardFiltered = await qualifyConditionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    rewardId: QUALIFY_REWARD_ID,
  });
  assert.equal(rewardFiltered.meta.rowCount, 2);

  const typeFiltered = await qualifyConditionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    type: 'DEPOSIT',
  });
  assert.equal(typeFiltered.meta.rowCount, 1);
  assert.equal(typeFiltered.data[0].id, DEPOSIT_CONDITION_ID);

  const statusFiltered = await qualifyConditionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    status: 'QUALIFYING',
  });
  assert.equal(statusFiltered.meta.rowCount, 1);
  assert.equal(statusFiltered.data[0].id, BET_CONDITION_ID);

  const searched = await qualifyConditionService.list(USER_ID, {
    pageIndex: 0,
    pageSize: 20,
    globalFilter: 'deposit condition',
  });
  assert.equal(searched.meta.rowCount, 1);
  assert.equal(searched.data[0].id, DEPOSIT_CONDITION_ID);

  const detail = await qualifyConditionService.getById(BET_CONDITION_ID, USER_ID);
  assert.ok(detail);
  assert.equal(detail.id, BET_CONDITION_ID);
  assert.equal(detail.tracking?.currentAttempts, 1);
  assert.equal(detail.linkedRewards.length, 1);
  assert.equal(detail.linkedRewards[0].id, QUALIFY_REWARD_ID);
}

function batchEvent() {
  return {
    eventName: 'QA Read Models FC vs QA Assertions FC',
    marketName: '1x2',
    eventOptions: 'TWO_OPTIONS',
    eventDate,
  };
}

function freebetUsageConditions() {
  return {
    type: 'FREEBET',
    timeframe: activeTimeframe,
    mustUseComplete: true,
    voidConsumesBalance: false,
  };
}
