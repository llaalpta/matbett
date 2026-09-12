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
const LOSSES_CASHBACK_REWARD_ID = 'qa_bet_registration_lifecycle_losses_cashback_reward';
const LOSSES_CASHBACK_CONDITION_ID = 'qa_bet_registration_lifecycle_losses_cashback_condition';
const CASHBACK_USAGE_REWARD_ID = 'qa_bet_registration_lifecycle_cashback_usage_reward';
const CASHBACK_USAGE_TRACKING_ID = 'qa_bet_registration_lifecycle_cashback_usage_tracking';
const ROLLOVER_REWARD_ID = 'qa_bet_registration_lifecycle_rollover_reward';
const ROLLOVER_TRACKING_ID = 'qa_bet_registration_lifecycle_rollover_tracking';
const NO_ROLLOVER_REWARD_ID = 'qa_bet_registration_lifecycle_no_rollover_reward';
const NO_ROLLOVER_TRACKING_ID = 'qa_bet_registration_lifecycle_no_rollover_tracking';
const ENHANCED_ODDS_REWARD_ID = 'qa_bet_registration_lifecycle_enhanced_odds_reward';
const ENHANCED_ODDS_TRACKING_ID = 'qa_bet_registration_lifecycle_enhanced_odds_tracking';
const CASINO_SPINS_REWARD_ID = 'qa_bet_registration_lifecycle_casino_spins_reward';
const CASINO_SPINS_TRACKING_ID = 'qa_bet_registration_lifecycle_casino_spins_tracking';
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
  await assertAvailablePromotionContextPreview();
  await assertStandaloneBatchLifecycle();
  await assertQualifyTrackingRegistrationAndUpdate();
  await assertLossesCashbackTrackingRegistrationAndDelete();
  await assertRewardUsageRegistrationAndDelete();
  await assertCashbackFreebetUsageRegistrationAndDelete();
  await assertBonusRewardUsageRegistrationAndDelete();
  await assertEnhancedOddsUsageRegistrationAndDelete();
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

  await prisma.reward.create({
    data: {
      id: LOSSES_CASHBACK_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'CASHBACK_FREEBET',
      value: 30,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'QUALIFYING',
      usageConditions: cashbackUsageConditions(activeTimeframe),
    },
  });

  await prisma.reward.create({
    data: {
      id: CASHBACK_USAGE_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'CASHBACK_FREEBET',
      value: 30,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      usageConditions: cashbackUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: CASHBACK_USAGE_TRACKING_ID,
      rewardId: CASHBACK_USAGE_REWARD_ID,
      type: 'CASHBACK_FREEBET',
      balance: 0,
      usageData: cashbackUsageData(),
    },
  });

  await prisma.reward.create({
    data: {
      id: ROLLOVER_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'BET_BONUS_ROLLOVER',
      value: 30,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      usageConditions: bonusRolloverUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: ROLLOVER_TRACKING_ID,
      rewardId: ROLLOVER_REWARD_ID,
      type: 'BET_BONUS_ROLLOVER',
      balance: 0,
      usageData: bonusRolloverUsageData(),
    },
  });

  await prisma.reward.create({
    data: {
      id: NO_ROLLOVER_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'BET_BONUS_NO_ROLLOVER',
      value: 40,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      usageConditions: bonusNoRolloverUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: NO_ROLLOVER_TRACKING_ID,
      rewardId: NO_ROLLOVER_REWARD_ID,
      type: 'BET_BONUS_NO_ROLLOVER',
      balance: 0,
      usageData: bonusNoRolloverUsageData(),
    },
  });

  await prisma.reward.create({
    data: {
      id: ENHANCED_ODDS_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'ENHANCED_ODDS',
      value: 0,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      usageConditions: enhancedOddsUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: ENHANCED_ODDS_TRACKING_ID,
      rewardId: ENHANCED_ODDS_REWARD_ID,
      type: 'ENHANCED_ODDS',
      balance: 0,
      usageData: enhancedOddsUsageData(),
    },
  });

  await prisma.reward.create({
    data: {
      id: CASINO_SPINS_REWARD_ID,
      promotionId: PROMOTION_ID,
      phaseId: PHASE_ID,
      type: 'CASINO_SPINS',
      value: 10,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      usageConditions: casinoSpinsUsageConditions(activeTimeframe),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: CASINO_SPINS_TRACKING_ID,
      rewardId: CASINO_SPINS_REWARD_ID,
      type: 'CASINO_SPINS',
      balance: 0,
      usageData: casinoSpinsUsageData(),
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

  await prisma.rewardQualifyCondition.create({
    data: {
      id: LOSSES_CASHBACK_CONDITION_ID,
      promotionId: PROMOTION_ID,
      type: 'LOSSES_CASHBACK',
      description: 'QA losses cashback condition',
      status: 'PENDING',
      priority: 2,
      balance: 0,
      timeframe: activeTimeframe,
      conditions: lossesCashbackConditions(),
      rewards: {
        connect: [{ id: LOSSES_CASHBACK_REWARD_ID }],
      },
    },
  });
}

async function assertAvailablePromotionContextPreview() {
  const contexts = await service.getAvailablePromotionContexts(USER_ID, ACCOUNT_ID);
  const qualifyContext = contexts.qualifyTrackingContexts.find(
    (context) => context.qualifyConditionId === QUALIFY_CONDITION_ID
  );
  const lossesCashbackContext = contexts.qualifyTrackingContexts.find(
    (context) => context.qualifyConditionId === LOSSES_CASHBACK_CONDITION_ID
  );
  const freebetContext = contexts.rewardUsageContexts.find(
    (context) => context.rewardId === USAGE_REWARD_ID
  );
  const cashbackUsageContext = contexts.rewardUsageContexts.find(
    (context) => context.rewardId === CASHBACK_USAGE_REWARD_ID
  );
  const rolloverContext = contexts.rewardUsageContexts.find(
    (context) => context.rewardId === ROLLOVER_REWARD_ID
  );
  const noRolloverContext = contexts.rewardUsageContexts.find(
    (context) => context.rewardId === NO_ROLLOVER_REWARD_ID
  );
  const enhancedOddsContext = contexts.rewardUsageContexts.find(
    (context) => context.rewardId === ENHANCED_ODDS_REWARD_ID
  );

  assert.ok(qualifyContext);
  assert.equal(qualifyContext.conditionPreview?.targetStake, 20);
  assert.equal(qualifyContext.rewards[0].rewardValue, 50);

  assert.ok(lossesCashbackContext);
  assert.equal(lossesCashbackContext.conditionPreview?.cashbackPercentage, 50);
  assert.equal(lossesCashbackContext.conditionPreview?.maxCashbackAmount, 20);
  assert.equal(lossesCashbackContext.conditionPreview?.calculationMethod, 'NET_LOSS');
  assert.equal(lossesCashbackContext.conditionPreview?.minOdds, 1.5);
  assert.equal(lossesCashbackContext.rewards[0].rewardType, 'CASHBACK_FREEBET');

  assert.ok(freebetContext);
  assert.equal(freebetContext.usagePreview?.remainingBalance, 50);
  assert.equal(freebetContext.usagePreview?.mustUseComplete, true);
  assert.equal(freebetContext.usagePreview?.stakeNotReturned, true);

  assert.ok(cashbackUsageContext);
  assert.equal(cashbackUsageContext.usagePreview?.totalCashback, 0);
  assert.equal(cashbackUsageContext.usagePreview?.minStake, 5);
  assert.equal(cashbackUsageContext.usagePreview?.allowMultipleBets, false);

  assert.ok(rolloverContext);
  assert.equal(rolloverContext.usagePreview?.remainingRollover, 150);
  assert.equal(rolloverContext.usagePreview?.minOdds, 1.5);
  assert.equal(rolloverContext.usagePreview?.minStake, 5);

  assert.ok(noRolloverContext);
  assert.equal(noRolloverContext.usagePreview?.totalUsed, 0);
  assert.equal(noRolloverContext.usagePreview?.maxConvertibleAmount, 40);

  assert.ok(enhancedOddsContext);
  assert.equal(enhancedOddsContext.usagePreview?.normalOdds, 2);
  assert.equal(enhancedOddsContext.usagePreview?.enhancedOdds, 2.5);
  assert.equal(enhancedOddsContext.usagePreview?.enhancedOddsMode, 'FIXED');
  assert.equal(enhancedOddsContext.usagePreview?.oddsUsed, 0);

  assert.equal(
    contexts.rewardUsageContexts.some((context) => context.rewardType === 'CASINO_SPINS'),
    false
  );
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

async function assertLossesCashbackTrackingRegistrationAndDelete() {
  const created = await service.registerBetsBatch(
    USER_ID,
    qualifyTrackingBatchInput({
      qualifyConditionId: LOSSES_CASHBACK_CONDITION_ID,
      rewardType: 'CASHBACK_FREEBET',
      rewardIds: [LOSSES_CASHBACK_REWARD_ID],
      calculationRewardId: LOSSES_CASHBACK_REWARD_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      participationKey: 'losses-cashback-main',
      mainStake: 30,
      mainProfit: -30,
      mainRisk: -30,
      hedgeStake: 24,
      hedgeProfit: 12,
      hedgeRisk: -24,
      batchProfit: -18,
      batchRisk: -54,
      status: 'LOST',
    })
  );

  assert.equal(created.scenarioId, 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO');
  assert.ok(created.calculationParticipationId);

  const participation = await prisma.betParticipation.findUniqueOrThrow({
    where: { id: created.calculationParticipationId },
  });
  assert.equal(participation.kind, 'QUALIFY_TRACKING');
  assert.equal(participation.rewardType, 'CASHBACK_FREEBET');
  assert.equal(participation.qualifyConditionId, LOSSES_CASHBACK_CONDITION_ID);
  assert.deepEqual(participation.rewardIds, [LOSSES_CASHBACK_REWARD_ID]);
  assert.equal(participation.calculationRewardId, LOSSES_CASHBACK_REWARD_ID);
  assert.equal(participation.contributesToTracking, true);

  await assertLossesCashbackTracking({
    expectedBalance: -60,
    expectedQualifyingBets: 1,
    expectedTotalStakes: 30,
    expectedTotalWinnings: 0,
    expectedTotalLosses: 30,
    expectedCashbackAmount: 15,
    expectedAppliedMaxLimit: 0,
  });

  await service.deleteBatch(USER_ID, created.id);
  await assertBatchDeleted(created.id);
  await assertLossesCashbackTracking({
    expectedBalance: 0,
    expectedQualifyingBets: 0,
    expectedTotalStakes: 0,
    expectedTotalWinnings: 0,
    expectedTotalLosses: 0,
    expectedCashbackAmount: 0,
    expectedAppliedMaxLimit: 0,
  });

  const uiLikeLostBet = await service.registerBetsBatch(
    USER_ID,
    qualifyTrackingBatchInput({
      qualifyConditionId: LOSSES_CASHBACK_CONDITION_ID,
      rewardType: 'CASHBACK_FREEBET',
      rewardIds: [LOSSES_CASHBACK_REWARD_ID],
      calculationRewardId: LOSSES_CASHBACK_REWARD_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      participationKey: 'losses-cashback-ui-like-main',
      mainStake: 30,
      mainProfit: 30,
      mainRisk: -30,
      hedgeStake: 24,
      hedgeProfit: 12,
      hedgeRisk: -24,
      batchProfit: 0,
      batchRisk: -54,
      status: 'LOST',
    })
  );

  await assertLossesCashbackTracking({
    expectedBalance: 0,
    expectedQualifyingBets: 1,
    expectedTotalStakes: 30,
    expectedTotalWinnings: 0,
    expectedTotalLosses: 30,
    expectedCashbackAmount: 15,
    expectedAppliedMaxLimit: 0,
  });

  await service.deleteBatch(USER_ID, uiLikeLostBet.id);
  await assertBatchDeleted(uiLikeLostBet.id);
  await assertLossesCashbackTracking({
    expectedBalance: 0,
    expectedQualifyingBets: 0,
    expectedTotalStakes: 0,
    expectedTotalWinnings: 0,
    expectedTotalLosses: 0,
    expectedCashbackAmount: 0,
    expectedAppliedMaxLimit: 0,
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

async function assertCashbackFreebetUsageRegistrationAndDelete() {
  const zeroBalanceUsage = await service.registerBetsBatch(
    USER_ID,
    cashbackFreebetSingleUseBatchInput()
  );

  assert.equal(zeroBalanceUsage.scenarioId ?? null, null);
  assert.equal(zeroBalanceUsage.calculationParticipationId ?? null, null);

  const zeroBalanceParticipation = await prisma.betParticipation.findFirstOrThrow({
    where: { batchId: zeroBalanceUsage.id },
  });
  assert.equal(zeroBalanceParticipation.kind, 'REWARD_USAGE');
  assert.equal(zeroBalanceParticipation.rewardType, 'CASHBACK_FREEBET');
  assert.equal(zeroBalanceParticipation.rewardId, CASHBACK_USAGE_REWARD_ID);
  assert.equal(zeroBalanceParticipation.usageTrackingId, CASHBACK_USAGE_TRACKING_ID);
  assert.equal(zeroBalanceParticipation.contributesToTracking, true);

  await assertCashbackUsageTracking({
    expectedTotalUsed: 10,
    expectedTotalCashback: 0,
    expectedBalance: 0,
  });

  const zeroBalanceUnavailableContexts = await service.getAvailablePromotionContexts(
    USER_ID,
    ACCOUNT_ID
  );
  assert.equal(
    zeroBalanceUnavailableContexts.rewardUsageContexts.some(
      (context) => context.rewardId === CASHBACK_USAGE_REWARD_ID
    ),
    false
  );

  await assert.rejects(
    () =>
      service.registerBetsBatch(
        USER_ID,
        cashbackFreebetSingleUseBatchInput({
          participationKey: 'cashback-zero-balance-duplicate',
        })
      ),
    /no remaining usage available/
  );

  await service.deleteBatch(USER_ID, zeroBalanceUsage.id);
  await assertBatchDeleted(zeroBalanceUsage.id);
  await assertCashbackUsageTracking({
    expectedTotalUsed: 0,
    expectedTotalCashback: 0,
    expectedBalance: 0,
  });

  const created = await service.registerBetsBatch(
    USER_ID,
    rewardUsageBatchInput({
      rewardType: 'CASHBACK_FREEBET',
      rewardId: CASHBACK_USAGE_REWARD_ID,
      usageTrackingId: CASHBACK_USAGE_TRACKING_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET',
      participationKey: 'cashback-usage-main',
    })
  );

  assert.equal(created.scenarioId, 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET');
  assert.ok(created.calculationParticipationId);

  const participation = await prisma.betParticipation.findUniqueOrThrow({
    where: { id: created.calculationParticipationId },
  });
  assert.equal(participation.kind, 'REWARD_USAGE');
  assert.equal(participation.rewardType, 'CASHBACK_FREEBET');
  assert.equal(participation.rewardId, CASHBACK_USAGE_REWARD_ID);
  assert.equal(participation.usageTrackingId, CASHBACK_USAGE_TRACKING_ID);
  assert.equal(participation.contributesToTracking, true);

  await assertCashbackUsageTracking({
    expectedTotalUsed: 25,
    expectedTotalCashback: 20,
    expectedBalance: 20,
  });

  const unavailableContexts = await service.getAvailablePromotionContexts(USER_ID, ACCOUNT_ID);
  assert.equal(
    unavailableContexts.rewardUsageContexts.some(
      (context) => context.rewardId === CASHBACK_USAGE_REWARD_ID
    ),
    false
  );

  await assert.rejects(
    () =>
      service.registerBetsBatch(
        USER_ID,
        rewardUsageBatchInput({
          rewardType: 'CASHBACK_FREEBET',
          rewardId: CASHBACK_USAGE_REWARD_ID,
          usageTrackingId: CASHBACK_USAGE_TRACKING_ID,
          scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET',
          participationKey: 'cashback-usage-duplicate',
        })
      ),
    /no remaining usage available/
  );

  await service.deleteBatch(USER_ID, created.id);
  await assertBatchDeleted(created.id);
  await assertCashbackUsageTracking({
    expectedTotalUsed: 0,
    expectedTotalCashback: 0,
    expectedBalance: 0,
  });
}

async function assertBonusRewardUsageRegistrationAndDelete() {
  const rolloverBatch = await service.registerBetsBatch(
    USER_ID,
    rewardUsageBatchInput({
      rewardType: 'BET_BONUS_ROLLOVER',
      rewardId: ROLLOVER_REWARD_ID,
      usageTrackingId: ROLLOVER_TRACKING_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      participationKey: 'rollover-main',
    })
  );
  const noRolloverBatch = await service.registerBetsBatch(
    USER_ID,
    rewardUsageBatchInput({
      rewardType: 'BET_BONUS_NO_ROLLOVER',
      rewardId: NO_ROLLOVER_REWARD_ID,
      usageTrackingId: NO_ROLLOVER_TRACKING_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      participationKey: 'no-rollover-main',
    })
  );

  await assertRolloverUsageTracking({
    expectedTotalUsed: 25,
    expectedRolloverProgress: 25,
    expectedRemainingRollover: 125,
    expectedBalance: 20,
  });
  await assertNoRolloverUsageTracking({
    expectedTotalUsed: 25,
    expectedBalance: 20,
  });

  await service.deleteBatch(USER_ID, rolloverBatch.id);
  await service.deleteBatch(USER_ID, noRolloverBatch.id);

  await assertRolloverUsageTracking({
    expectedTotalUsed: 0,
    expectedRolloverProgress: 0,
    expectedRemainingRollover: 150,
    expectedBalance: 0,
  });
  await assertNoRolloverUsageTracking({
    expectedTotalUsed: 0,
    expectedBalance: 0,
  });
}

async function assertEnhancedOddsUsageRegistrationAndDelete() {
  const created = await service.registerBetsBatch(
    USER_ID,
    rewardUsageBatchInput({
      rewardType: 'ENHANCED_ODDS',
      rewardId: ENHANCED_ODDS_REWARD_ID,
      usageTrackingId: ENHANCED_ODDS_TRACKING_ID,
      scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
      participationKey: 'enhanced-odds-main',
      odds: 2.5,
      enhancedOdds: { originalOdds: 2 },
    })
  );

  assert.equal(created.scenarioId, 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO');
  assert.ok(created.calculationParticipationId);
  assert.equal(created.legs[0].enhancedOdds?.originalOdds, 2);
  assert.equal(created.legs[0].odds, 2.5);

  const bet = await prisma.bet.findUniqueOrThrow({
    where: { id: created.legs[0].id },
  });
  assert.equal(bet.enhancedOdds?.originalOdds, 2);

  const participation = await prisma.betParticipation.findUniqueOrThrow({
    where: { id: created.calculationParticipationId },
  });
  assert.equal(participation.kind, 'REWARD_USAGE');
  assert.equal(participation.rewardType, 'ENHANCED_ODDS');
  assert.equal(participation.rewardId, ENHANCED_ODDS_REWARD_ID);
  assert.equal(participation.usageTrackingId, ENHANCED_ODDS_TRACKING_ID);
  assert.equal(participation.contributesToTracking, true);

  await assertEnhancedOddsUsageTracking({
    expectedOddsUsed: 1,
    expectedBalance: 20,
  });

  const unavailableContexts = await service.getAvailablePromotionContexts(USER_ID, ACCOUNT_ID);
  assert.equal(
    unavailableContexts.rewardUsageContexts.some(
      (context) => context.rewardId === ENHANCED_ODDS_REWARD_ID
    ),
    false
  );

  await assert.rejects(
    () =>
      service.registerBetsBatch(
        USER_ID,
        rewardUsageBatchInput({
          rewardType: 'ENHANCED_ODDS',
          rewardId: ENHANCED_ODDS_REWARD_ID,
          usageTrackingId: ENHANCED_ODDS_TRACKING_ID,
          scenarioId: 'SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO',
          participationKey: 'enhanced-odds-duplicate',
          odds: 2.5,
          enhancedOdds: { originalOdds: 2 },
        })
      ),
    /no remaining usage available/
  );

  await service.deleteBatch(USER_ID, created.id);
  await assertBatchDeleted(created.id);
  await assertEnhancedOddsUsageTracking({
    expectedOddsUsed: 0,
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
  qualifyConditionId = QUALIFY_CONDITION_ID,
  rewardType = 'FREEBET',
  rewardIds = [QUALIFY_REWARD_ID],
  calculationRewardId = QUALIFY_REWARD_ID,
  scenarioId = 'SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET',
  participationKey = 'qualify-main',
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
      scenarioId,
      target: targetParticipationId
        ? { participationId: targetParticipationId }
        : { participationKey },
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
              : participationKey,
            kind: 'QUALIFY_TRACKING',
            rewardType,
            contributesToTracking: true,
            qualifyConditionId,
            rewardIds,
            calculationRewardId,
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

function rewardUsageBatchInput({
  accountId = ACCOUNT_ID,
  contributesToTracking = true,
  rewardType = 'FREEBET',
  rewardId = USAGE_REWARD_ID,
  usageTrackingId = USAGE_TRACKING_ID,
  scenarioId = 'SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET',
  participationKey = 'usage-main',
  odds = 2.8,
  enhancedOdds,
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
      scenarioId,
      target: { participationKey },
    },
    events: [baseEvent()],
    legs: [
      {
        legRole: 'MAIN',
        legOrder: 0,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        odds,
        stake: 25,
        commission: 0,
        profit: 45,
        risk: -25,
        yield: 80,
        status: 'PENDING',
        placedAt,
        ...(enhancedOdds ? { enhancedOdds } : {}),
        participations: [
          {
            participationKey,
            kind: 'REWARD_USAGE',
            rewardType,
            contributesToTracking,
            usageTrackingId,
            rewardId,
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

function cashbackFreebetSingleUseBatchInput({
  accountId = ACCOUNT_ID,
  participationKey = 'cashback-zero-balance-main',
} = {}) {
  return {
    operation: { lineMode: 'SINGLE' },
    strategy: { kind: 'NONE' },
    calculation: {},
    events: [baseEvent()],
    legs: [
      {
        legOrder: 0,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        odds: 2,
        stake: 10,
        commission: 0,
        profit: 10,
        risk: -10,
        yield: 100,
        status: 'WON',
        placedAt,
        participations: [
          {
            participationKey,
            kind: 'REWARD_USAGE',
            rewardType: 'CASHBACK_FREEBET',
            contributesToTracking: true,
            usageTrackingId: CASHBACK_USAGE_TRACKING_ID,
            rewardId: CASHBACK_USAGE_REWARD_ID,
          },
        ],
      },
    ],
    profit: 10,
    risk: -10,
    yield: 100,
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

function lossesCashbackConditions() {
  return {
    cashbackPercentage: 50,
    maxCashbackAmount: 20,
    calculationMethod: 'NET_LOSS',
    oddsRestriction: {
      minOdds: 1.5,
    },
    stakeRestriction: {
      minStake: 5,
    },
    requiredBetOutcome: 'LOSE',
    allowMultipleBets: true,
    countOnlySettledBets: true,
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

function cashbackUsageConditions(timeframe) {
  return {
    type: 'CASHBACK_FREEBET',
    timeframe,
    stakeRestriction: {
      minStake: 5,
    },
    requiredBetOutcome: 'ANY',
    allowMultipleBets: false,
  };
}

function bonusRolloverUsageConditions(timeframe) {
  return {
    type: 'BET_BONUS_ROLLOVER',
    timeframe,
    multiplier: 5,
    expectedLossPercentage: 5,
    oddsRestriction: {
      minOdds: 1.5,
    },
    stakeRestriction: {
      minStake: 5,
    },
    allowMultipleBets: true,
  };
}

function bonusNoRolloverUsageConditions(timeframe) {
  return {
    type: 'BET_BONUS_NO_ROLLOVER',
    timeframe,
    maxConvertibleAmount: 40,
    oddsRestriction: {
      minOdds: 1.4,
    },
    stakeRestriction: {
      minStake: 5,
    },
    allowMultipleBets: true,
  };
}

function enhancedOddsUsageConditions(timeframe) {
  return {
    type: 'ENHANCED_ODDS',
    timeframe,
    normalOdds: 2,
    enhancedOdds: 2.5,
    enhancedOddsMode: 'FIXED',
    allowMultipleBets: false,
  };
}

function casinoSpinsUsageConditions(timeframe) {
  return {
    type: 'CASINO_SPINS',
    timeframe,
    spinsCount: 10,
    gameTitle: 'QA game',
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

function cashbackUsageData(overrides = {}) {
  return {
    type: 'CASHBACK_FREEBET',
    totalUsed: 0,
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    totalCashback: 0,
    ...overrides,
  };
}

function bonusRolloverUsageData(overrides = {}) {
  return {
    type: 'BET_BONUS_ROLLOVER',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    totalUsed: 0,
    rolloverProgress: 0,
    remainingRollover: 150,
    ...overrides,
  };
}

function bonusNoRolloverUsageData(overrides = {}) {
  return {
    type: 'BET_BONUS_NO_ROLLOVER',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    totalUsed: 0,
    ...overrides,
  };
}

function enhancedOddsUsageData(overrides = {}) {
  return {
    type: 'ENHANCED_ODDS',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    oddsUsed: 0,
    ...overrides,
  };
}

function casinoSpinsUsageData(overrides = {}) {
  return {
    type: 'CASINO_SPINS',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    spinsUsed: 0,
    remainingSpins: 10,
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

async function assertLossesCashbackTracking({
  expectedBalance,
  expectedQualifyingBets,
  expectedTotalStakes,
  expectedTotalWinnings,
  expectedTotalLosses,
  expectedCashbackAmount,
  expectedAppliedMaxLimit,
}) {
  const condition = await prisma.rewardQualifyCondition.findUniqueOrThrow({
    where: { id: LOSSES_CASHBACK_CONDITION_ID },
  });

  assert.equal(condition.balance, expectedBalance);
  assert.equal(condition.trackingData?.type, 'LOSSES_CASHBACK');
  assert.equal(condition.trackingData?.qualifyingBets.length, expectedQualifyingBets);
  assert.equal(condition.trackingData?.totalStakes, expectedTotalStakes);
  assert.equal(condition.trackingData?.totalWinnings, expectedTotalWinnings);
  assert.equal(condition.trackingData?.totalLosses, expectedTotalLosses);
  assert.equal(condition.trackingData?.calculatedCashbackAmount, expectedCashbackAmount);
  assert.equal(condition.trackingData?.appliedMaxLimit, expectedAppliedMaxLimit);
}

async function assertCashbackUsageTracking({
  expectedTotalUsed,
  expectedTotalCashback,
  expectedBalance,
}) {
  const usageTracking = await prisma.rewardUsageTracking.findUniqueOrThrow({
    where: { id: CASHBACK_USAGE_TRACKING_ID },
  });

  assert.equal(usageTracking.balance, expectedBalance);
  assert.equal(usageTracking.usageData?.type, 'CASHBACK_FREEBET');
  if (expectedTotalUsed !== undefined) {
    assert.equal(usageTracking.usageData?.totalUsed, expectedTotalUsed);
  }
  assert.equal(usageTracking.usageData?.totalCashback, expectedTotalCashback);
}

async function assertRolloverUsageTracking({
  expectedTotalUsed,
  expectedRolloverProgress,
  expectedRemainingRollover,
  expectedBalance,
}) {
  const usageTracking = await prisma.rewardUsageTracking.findUniqueOrThrow({
    where: { id: ROLLOVER_TRACKING_ID },
  });

  assert.equal(usageTracking.balance, expectedBalance);
  assert.equal(usageTracking.usageData?.type, 'BET_BONUS_ROLLOVER');
  assert.equal(usageTracking.usageData?.totalUsed, expectedTotalUsed);
  assert.equal(usageTracking.usageData?.rolloverProgress, expectedRolloverProgress);
  assert.equal(usageTracking.usageData?.remainingRollover, expectedRemainingRollover);
}

async function assertNoRolloverUsageTracking({ expectedTotalUsed, expectedBalance }) {
  const usageTracking = await prisma.rewardUsageTracking.findUniqueOrThrow({
    where: { id: NO_ROLLOVER_TRACKING_ID },
  });

  assert.equal(usageTracking.balance, expectedBalance);
  assert.equal(usageTracking.usageData?.type, 'BET_BONUS_NO_ROLLOVER');
  assert.equal(usageTracking.usageData?.totalUsed, expectedTotalUsed);
}

async function assertEnhancedOddsUsageTracking({ expectedOddsUsed, expectedBalance }) {
  const usageTracking = await prisma.rewardUsageTracking.findUniqueOrThrow({
    where: { id: ENHANCED_ODDS_TRACKING_ID },
  });

  assert.equal(usageTracking.balance, expectedBalance);
  assert.equal(usageTracking.usageData?.type, 'ENHANCED_ODDS');
  assert.equal(usageTracking.usageData?.oddsUsed, expectedOddsUsed);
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
