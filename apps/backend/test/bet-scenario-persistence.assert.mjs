import assert from 'node:assert/strict';

import {
  calculatedBetScenarioIds,
  calculateBetBatchTotals,
  calculateBetScenario,
  getScenarioDescriptor,
  getScenarioId,
  isPrepaymentScenario,
  isUnmatchedScenario,
  isUseFreebetScenario,
  roundToCents,
  validateLegShapeByScenario,
} from '@matbett/shared';

import { prisma } from '../src/lib/prisma.ts';
import { BetService } from '../src/services/bet.service.ts';

const service = new BetService();

const USER_ID = 'qa_bet_scenario_persistence_user';
const PRIMARY_ACCOUNT_ID = 'qa_bet_scenario_persistence_primary_account';
const HEDGE_ACCOUNT_ID = 'qa_bet_scenario_persistence_hedge_account';

const activeTimeframe = {
  mode: 'ABSOLUTE',
  start: '2026-01-01T00:00:00.000Z',
  end: '2026-12-31T23:59:59.000Z',
};

const placedAt = new Date('2026-07-01T10:00:00.000Z');
const mainStake = 25;
const mainOdds = 2.77;
const mainCommission = 0;
const hedge1Odds = 2.8;
const hedge1Commission = 2;
const hedge2Odds = 3.15;
const hedge2Commission = 2;
const hedge3Odds = 4.2;
const hedge3Commission = 2;
const rewardValue = 50;
const retentionRate = 70;

await cleanup();
await createBaseFixtures();

try {
  await assertAllCalculatedScenariosPersist();
} finally {
  await cleanup();
}

async function assertAllCalculatedScenariosPersist() {
  for (const [index, scenarioId] of calculatedBetScenarioIds.entries()) {
    const descriptor = getScenarioDescriptor(scenarioId);
    const context = await createScenarioContext(index, descriptor);

    if (descriptor.hedgeAdjustmentType) {
      await assertAdjustmentScenarioPersists(scenarioId, context);
    } else {
      const result = calculateValidScenario(scenarioId);
      const batchInput = buildBatchInput({
        scenarioId,
        descriptor,
        result,
        context,
      });
      const created = await service.registerBetsBatch(USER_ID, batchInput);
      const reopened = await service.getBatch(USER_ID, created.id);

      assertPersistedScenario(reopened, {
        scenarioId,
        descriptor,
        input: batchInput,
        context,
      });
    }
  }
}

async function assertAdjustmentScenarioPersists(scenarioId, context) {
  const descriptor = getScenarioDescriptor(scenarioId);
  const baseScenarioId = getScenarioId({
    strategyType: descriptor.strategyType,
    lineMode: descriptor.lineMode,
    mode: descriptor.mode,
    promoAction: descriptor.promoAction,
    dutchingOptionsCount: descriptor.dutchingOptionsCount,
  });

  assert.ok(baseScenarioId, `Missing base scenario for adjustment ${scenarioId}`);

  const baseDescriptor = getScenarioDescriptor(baseScenarioId);
  const baseResult = calculateValidScenario(baseScenarioId);
  const baseInput = buildBatchInput({
    scenarioId: baseScenarioId,
    descriptor: baseDescriptor,
    result: baseResult,
    context,
  });
  const created = await service.registerBetsBatch(USER_ID, baseInput);
  const targetParticipationId =
    context && created.calculationParticipationId
      ? created.calculationParticipationId
      : undefined;

  const result = calculateValidScenario(scenarioId);
  const updateInput = buildBatchInput({
    scenarioId,
    descriptor,
    result,
    context,
    existingBatch: created,
    targetParticipationId,
  });
  const updated = await service.updateBatch(USER_ID, created.id, updateInput);
  const reopened = await service.getBatch(USER_ID, updated.id);

  assertPersistedScenario(reopened, {
    scenarioId,
    descriptor,
    input: updateInput,
    context,
    targetParticipationId,
  });
  assert.equal(reopened?.id, created.id, `${scenarioId} should update the original batch`);
}

function calculateValidScenario(scenarioId) {
  const args = buildCalculationArgs(scenarioId);
  const result = calculateBetScenario(args);

  assert.ok(
    result.outcomes.rows.length > 0,
    `${scenarioId} produced an empty outcome summary`
  );

  return result;
}

function buildCalculationArgs(scenarioId) {
  const args = {
    scenarioId,
    mainStake,
    mainOdds,
    mainCommission,
    hedge1Odds,
    hedge1Commission,
    hedge2Odds,
    hedge2Commission,
    hedge3Odds,
    hedge3Commission,
    rewardValue,
    retentionRate,
  };

  if (!isUnmatchedScenario(scenarioId)) {
    return args;
  }

  const adjustment = buildUnmatchedAdjustment(scenarioId);

  return {
    ...args,
    hedge1Stake: adjustment.originalStake,
    unmatchedMatchedStake: adjustment.matchedStake,
    unmatchedCancelledStake: adjustment.cancelledStake,
  };
}

function buildUnmatchedAdjustment(scenarioId) {
  const baseScenarioId = getScenarioId({
    strategyType: 'MATCHED_BETTING',
    lineMode: 'SINGLE',
    mode: 'STANDARD',
    promoAction: getScenarioDescriptor(scenarioId).promoAction,
  });
  assert.ok(baseScenarioId, `Missing base scenario for ${scenarioId}`);

  const baseResult = calculateBetScenario({
    scenarioId: baseScenarioId,
    mainStake,
    mainOdds,
    mainCommission,
    hedge1Odds,
    hedge1Commission,
    hedge2Odds,
    hedge2Commission,
    rewardValue,
    retentionRate,
  });
  const originalStake = roundToCents(baseResult.rawSuggestedHedgeStake ?? baseResult.hedge1.stake);
  const matchedStake = roundToCents(originalStake * 0.8);

  return {
    originalStake,
    matchedStake,
    cancelledStake: roundToCents(originalStake - matchedStake),
    originalProfit: baseResult.hedge1.profit,
    originalRisk: baseResult.hedge1.risk,
    originalYield: baseResult.hedge1.yield,
  };
}

function buildBatchInput({
  scenarioId,
  descriptor,
  result,
  context,
  existingBatch,
  targetParticipationId,
}) {
  const events = buildEvents(scenarioId, descriptor);
  const legs = descriptor.expectedLegRoles.map((role, legOrder) =>
    buildLeg({
      scenarioId,
      descriptor,
      role,
      legOrder,
      events,
      result,
      context,
      existingBatch,
    })
  );
  const totals = calculateBetBatchTotals({
    legs,
    scenarioOutcomeSummary: result.outcomes,
  });

  return {
    operation: {
      lineMode: descriptor.lineMode,
    },
    strategy: buildStrategy(descriptor),
    calculation: buildCalculationContext({
      scenarioId,
      context,
      targetParticipationId,
    }),
    events,
    legs,
    ...totals,
  };
}

function buildStrategy(descriptor) {
  return {
    kind: 'HEDGE',
    strategyType: descriptor.strategyType,
    lineMode: descriptor.lineMode,
    mode: descriptor.mode,
    dutchingOptionsCount: descriptor.dutchingOptionsCount,
    hedgeAdjustmentType: descriptor.hedgeAdjustmentType,
  };
}

function buildCalculationContext({ scenarioId, context, targetParticipationId }) {
  if (!context) {
    return { scenarioId };
  }

  return {
    scenarioId,
    target: targetParticipationId
      ? { participationId: targetParticipationId }
      : { participationKey: context.participationKey },
  };
}

function buildEvents(scenarioId, descriptor) {
  const eventCount =
    descriptor.lineMode === 'SINGLE' ? 1 : descriptor.lineMode === 'COMBINED_2' ? 2 : 3;
  const eventOptions =
    descriptor.lineMode === 'SINGLE' && descriptor.strategyType === 'DUTCHING'
      ? descriptor.dutchingOptionsCount === 3
        ? 'THREE_OPTIONS'
        : 'TWO_OPTIONS'
      : 'TWO_OPTIONS';

  return Array.from({ length: eventCount }, (_, index) => ({
    eventName: `QA Scenario ${scenarioId} E${index + 1}`,
    marketName: '1x2',
    eventOptions,
    eventDate: new Date(`2026-07-${String(index + 1).padStart(2, '0')}T20:00:00.000Z`),
  }));
}

function buildLeg({
  scenarioId,
  descriptor,
  role,
  legOrder,
  events,
  result,
  context,
  existingBatch,
}) {
  const existingLeg = existingBatch?.legs.find((leg) => leg.legRole === role);
  const values = getLegValues(result, role);
  const unmatchedAdjustment =
    isUnmatchedScenario(scenarioId) && role === 'HEDGE1'
      ? buildUnmatchedAdjustment(scenarioId)
      : undefined;
  const prepaymentAdjustment =
    isPrepaymentScenario(scenarioId) && role === 'MAIN'
      ? result.adjustment
      : undefined;

  return {
    ...(existingLeg ? { betId: existingLeg.id } : {}),
    legRole: role,
    legOrder,
    bookmakerAccountId:
      role === 'MAIN' || (role === 'HEDGE2' && isPrepaymentScenario(scenarioId))
        ? PRIMARY_ACCOUNT_ID
        : HEDGE_ACCOUNT_ID,
    selections: buildSelections(descriptor, role, events),
    odds: getLegOdds(role),
    stake: unmatchedAdjustment?.originalStake ?? values.stake,
    commission: getLegCommission(role, scenarioId),
    profit: values.profit,
    risk: values.risk,
    yield: values.yield,
    status: 'PENDING',
    placedAt,
    ...(unmatchedAdjustment
      ? {
          adjustment: {
            type: 'UNMATCHED',
            matchedStake: unmatchedAdjustment.matchedStake,
            cancelledStake: unmatchedAdjustment.cancelledStake,
            originalStake: unmatchedAdjustment.originalStake,
            activeStake: result.adjustment?.activeStake ?? unmatchedAdjustment.matchedStake,
            originalProfit: result.adjustment?.originalProfit ?? unmatchedAdjustment.originalProfit,
            originalRisk: result.adjustment?.originalRisk ?? unmatchedAdjustment.originalRisk,
            originalYield: result.adjustment?.originalYield ?? unmatchedAdjustment.originalYield,
          },
        }
      : {}),
    ...(prepaymentAdjustment?.type === 'PREPAYMENT'
      ? {
          adjustment: {
            type: 'PREPAYMENT',
            originalStake: prepaymentAdjustment.originalStake,
            originalProfit: prepaymentAdjustment.originalProfit,
            originalRisk: prepaymentAdjustment.originalRisk,
            originalYield: prepaymentAdjustment.originalYield,
          },
        }
      : {}),
    participations:
      role === 'MAIN' && context
        ? [buildParticipation(context, existingLeg?.participations[0]?.id)]
        : [],
  };
}

function buildSelections(descriptor, role, events) {
  if (descriptor.lineMode === 'SINGLE') {
    return [{ eventIndex: 0, selection: selectionLabel(role) }];
  }

  if (role === 'MAIN') {
    return events.map((_, index) => ({
      eventIndex: index,
      selection: `Principal E${index + 1}`,
      odds: [1.62, 1.71, 1.83][index],
    }));
  }

  return [
    {
      eventIndex: Math.min(roleIndex(role) - 1, events.length - 1),
      selection: `${selectionLabel(role)} E${Math.min(roleIndex(role), events.length)}`,
    },
  ];
}

function buildParticipation(context, existingParticipationId) {
  if (context.kind === 'QUALIFY_TRACKING') {
    return {
      participationKey: existingParticipationId
        ? `persisted:${existingParticipationId}`
        : context.participationKey,
      kind: 'QUALIFY_TRACKING',
      rewardType: 'FREEBET',
      contributesToTracking: true,
      qualifyConditionId: context.qualifyConditionId,
      rewardIds: [context.rewardId],
      calculationRewardId: context.rewardId,
    };
  }

  return {
    participationKey: existingParticipationId
      ? `persisted:${existingParticipationId}`
      : context.participationKey,
    kind: 'REWARD_USAGE',
    rewardType: 'FREEBET',
    contributesToTracking: true,
    usageTrackingId: context.usageTrackingId,
    rewardId: context.rewardId,
  };
}

function getLegValues(result, role) {
  switch (role) {
    case 'MAIN':
      return result.main;
    case 'HEDGE1':
      return result.hedge1;
    case 'HEDGE2':
      assert.ok(result.hedge2, 'Expected HEDGE2 values');
      return result.hedge2;
    case 'HEDGE3':
      assert.ok(result.hedge3, 'Expected HEDGE3 values');
      return result.hedge3;
    default:
      throw new Error(`Unsupported role: ${role}`);
  }
}

function getLegOdds(role) {
  switch (role) {
    case 'MAIN':
      return mainOdds;
    case 'HEDGE1':
      return hedge1Odds;
    case 'HEDGE2':
      return hedge2Odds;
    case 'HEDGE3':
      return hedge3Odds;
    default:
      throw new Error(`Unsupported role: ${role}`);
  }
}

function getLegCommission(role, scenarioId) {
  if (role === 'MAIN') {
    return mainCommission;
  }

  if (role === 'HEDGE2' && isPrepaymentScenario(scenarioId)) {
    return 0;
  }

  return role === 'HEDGE3' ? hedge3Commission : hedge1Commission;
}

function selectionLabel(role) {
  return role === 'MAIN' ? 'Principal' : `Cobertura ${roleIndex(role)}`;
}

function roleIndex(role) {
  return role === 'HEDGE1' ? 1 : role === 'HEDGE2' ? 2 : role === 'HEDGE3' ? 3 : 0;
}

function assertPersistedScenario(batch, { scenarioId, descriptor, input, context, targetParticipationId }) {
  assert.ok(batch, `${scenarioId} was not persisted`);
  assert.equal(batch.scenarioId, scenarioId);
  assert.deepEqual(batch.operation, input.operation);
  assert.deepEqual(batch.strategy, input.strategy);
  assert.equal(batch.legs.length, descriptor.expectedLegRoles.length);
  assert.deepEqual(
    batch.legs.map((leg) => leg.legRole),
    descriptor.expectedLegRoles
  );
  assert.equal(batch.events.length, input.events.length);
  assertSamePersistedNumber(batch.profit, input.profit);
  assertSamePersistedNumber(batch.risk, input.risk);
  assertSamePersistedNumber(batch.yield, input.yield);

  const shapeValidation = validateLegShapeByScenario(scenarioId, batch.legs);
  assert.equal(shapeValidation.valid, true, shapeValidation.issues.join('; '));

  for (const expectedLeg of input.legs) {
    const persistedLeg = batch.legs.find((leg) => leg.legRole === expectedLeg.legRole);
    assert.ok(persistedLeg, `${scenarioId} missing ${expectedLeg.legRole}`);
    assertSamePersistedNumber(persistedLeg.odds, expectedLeg.odds);
    assertSamePersistedNumber(persistedLeg.stake, expectedLeg.stake);
    assertSamePersistedNumber(persistedLeg.commission, expectedLeg.commission);
    assertSamePersistedNumber(persistedLeg.profit, expectedLeg.profit);
    assertSamePersistedNumber(persistedLeg.risk, expectedLeg.risk);
    assertSamePersistedNumber(persistedLeg.yield, expectedLeg.yield);
    assert.deepEqual(persistedLeg.adjustment, expectedLeg.adjustment);
  }

  if (!context) {
    assert.equal(batch.calculationParticipationId, undefined);
    assert.equal(
      batch.legs.flatMap((leg) => leg.participations).length,
      0
    );
    return;
  }

  const participations = batch.legs.flatMap((leg) => leg.participations);
  assert.equal(participations.length, 1);
  assert.equal(batch.calculationParticipationId, targetParticipationId ?? participations[0].id);
  assert.equal(participations[0].kind, context.kind);
  assert.equal(participations[0].rewardType, 'FREEBET');
  assert.equal(participations[0].contributesToTracking, true);

  if (context.kind === 'QUALIFY_TRACKING') {
    assert.equal(participations[0].qualifyConditionId, context.qualifyConditionId);
    assert.deepEqual(participations[0].rewardIds, [context.rewardId]);
    assert.equal(participations[0].calculationRewardId, context.rewardId);
  } else {
    assert.equal(participations[0].usageTrackingId, context.usageTrackingId);
    assert.equal(participations[0].rewardId, context.rewardId);
  }
}

function assertSamePersistedNumber(actual, expected) {
  assert.equal(normalizeSignedZero(actual), normalizeSignedZero(expected));
}

function normalizeSignedZero(value) {
  return Object.is(value, -0) ? 0 : value;
}

async function createScenarioContext(index, descriptor) {
  if (descriptor.promoAction === 'NO_PROMO') {
    return undefined;
  }

  const prefix = `qa_bsp_${String(index).padStart(2, '0')}`;
  const promotionId = `${prefix}_promotion`;
  const phaseId = `${prefix}_phase`;
  const rewardId = `${prefix}_reward`;
  const participationKey = `${prefix}_target`;

  await prisma.promotion.create({
    data: {
      id: promotionId,
      userId: USER_ID,
      name: `QA UI Review 2026-07-01 ${descriptor.id}`,
      bookmaker: 'QA Scenario Bookmaker',
      bookmakerAccountId: PRIMARY_ACCOUNT_ID,
      status: 'ACTIVE',
      timeframe: activeTimeframe,
      cardinality: 'SINGLE',
      activationMethod: 'AUTOMATIC',
    },
  });

  await prisma.phase.create({
    data: {
      id: phaseId,
      promotionId,
      name: 'Fase 1',
      status: 'ACTIVE',
      timeframe: activeTimeframe,
      activationMethod: 'AUTOMATIC',
    },
  });

  if (descriptor.promoAction === 'GENERATE_FREEBET') {
    const qualifyConditionId = `${prefix}_condition`;

    await prisma.reward.create({
      data: {
        id: rewardId,
        promotionId,
        phaseId,
        type: 'FREEBET',
        value: rewardValue,
        valueType: 'FIXED',
        activationMethod: 'AUTOMATIC',
        claimMethod: 'AUTOMATIC',
        status: 'QUALIFYING',
        typeSpecificFields: { stakeNotReturned: true },
      },
    });

    await prisma.rewardQualifyCondition.create({
      data: {
        id: qualifyConditionId,
        promotionId,
        type: 'BET',
        description: `QA scenario condition ${descriptor.id}`,
        status: 'PENDING',
        priority: 1,
        balance: 0,
        timeframe: activeTimeframe,
        conditions: betQualifyConditions(),
        rewards: {
          connect: [{ id: rewardId }],
        },
      },
    });

    return {
      kind: 'QUALIFY_TRACKING',
      participationKey,
      qualifyConditionId,
      rewardId,
    };
  }

  const usageTrackingId = `${prefix}_usage_tracking`;

  await prisma.reward.create({
    data: {
      id: rewardId,
      promotionId,
      phaseId,
      type: 'FREEBET',
      value: 100,
      valueType: 'FIXED',
      activationMethod: 'AUTOMATIC',
      claimMethod: 'AUTOMATIC',
      status: 'RECEIVED',
      typeSpecificFields: { stakeNotReturned: true },
      usageConditions: freebetUsageConditions(),
    },
  });

  await prisma.rewardUsageTracking.create({
    data: {
      id: usageTrackingId,
      rewardId,
      type: 'FREEBET',
      balance: 0,
      usageData: freebetUsageData(),
    },
  });

  assert.equal(isUseFreebetScenario(descriptor.id), true);

  return {
    kind: 'REWARD_USAGE',
    participationKey,
    usageTrackingId,
    rewardId,
  };
}

async function createBaseFixtures() {
  await prisma.user.create({
    data: {
      id: USER_ID,
      email: 'qa-bet-scenario-persistence@example.test',
      hashedPassword: 'qa-test',
      name: 'QA Bet Scenario Persistence',
    },
  });

  await prisma.bookmakerAccount.createMany({
    data: [
      {
        id: PRIMARY_ACCOUNT_ID,
        userId: USER_ID,
        bookmaker: 'QA Scenario Bookmaker',
        accountType: 'SPORTSBOOK',
        accountIdentifier: 'primary',
        realBalance: 1000,
      },
      {
        id: HEDGE_ACCOUNT_ID,
        userId: USER_ID,
        bookmaker: 'QA Scenario Exchange',
        accountType: 'EXCHANGE',
        accountIdentifier: 'hedge',
        realBalance: 1000,
      },
    ],
  });
}

async function cleanup() {
  await prisma.betRegistrationBatch.deleteMany({ where: { userId: USER_ID } });
  await prisma.deposit.deleteMany({ where: { userId: USER_ID } });
  await prisma.promotion.deleteMany({ where: { userId: USER_ID } });
  await prisma.bookmakerAccount.deleteMany({ where: { userId: USER_ID } });
  await prisma.user.deleteMany({ where: { id: USER_ID } });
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

function freebetUsageConditions() {
  return {
    type: 'FREEBET',
    timeframe: activeTimeframe,
    mustUseComplete: false,
    voidConsumesBalance: true,
    allowMultipleBets: true,
  };
}

function freebetUsageData() {
  return {
    type: 'FREEBET',
    totalRisk: 0,
    totalProfit: 0,
    balance: 0,
    yield: 0,
    totalUsed: 0,
    remainingBalance: 100,
  };
}
