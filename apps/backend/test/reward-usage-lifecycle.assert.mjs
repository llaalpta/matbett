import assert from 'node:assert/strict';

import { BetService } from '../src/services/bet.service.ts';

const service = new BetService();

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

const rewardUsageParticipation = {
  kind: 'REWARD_USAGE',
  participationKey: 'usage-1',
  rewardType: 'FREEBET',
  usageTrackingId: 'usage-1',
  rewardId: 'reward-1',
  contributesToTracking: true,
};

function buildReferences({ usageData, usageConditions = {} } = {}) {
  return {
    bookmakerAccounts: new Map(),
    qualifyConditions: new Map(),
    usageTrackings: new Map([
      [
        'usage-1',
        {
          id: 'usage-1',
          type: 'FREEBET',
          usageData: {
            type: 'FREEBET',
            totalRisk: 0,
            totalProfit: 0,
            balance: 0,
            yield: 0,
            totalUsed: 0,
            remainingBalance: 50,
            ...usageData,
          },
          rewardId: 'reward-1',
          reward: {
            id: 'reward-1',
            type: 'FREEBET',
            value: 50,
            status: 'RECEIVED',
            usageConditions: {
              type: 'FREEBET',
              timeframe: activeTimeframe,
              mustUseComplete: true,
              voidConsumesBalance: true,
              allowMultipleBets: false,
              ...usageConditions,
            },
            phaseId: 'phase-1',
            phase: {
              id: 'phase-1',
              name: 'Fase 1',
              status: 'ACTIVE',
            },
            promotion: {
              id: 'promotion-1',
              name: 'Promocion QA',
              bookmakerAccountId: 'account-1',
              status: 'ACTIVE',
              timeframe: activeTimeframe,
            },
          },
        },
      ],
    ]),
  };
}

const validContext = service.resolveParticipationContext(
  buildReferences(),
  rewardUsageParticipation,
  'account-1'
);

assert.deepEqual(validContext, {
  promotionId: 'promotion-1',
  phaseId: 'phase-1',
});

assert.throws(
  () =>
    service.resolveParticipationContext(
      buildReferences({
        usageData: {
          totalUsed: 50,
          remainingBalance: 0,
        },
      }),
      rewardUsageParticipation,
      'account-1'
    ),
  /no remaining usage available/
);

assert.throws(
  () =>
    service.resolveParticipationContext(
      buildReferences({
        usageConditions: {
          timeframe: expiredTimeframe,
        },
      }),
      rewardUsageParticipation,
      'account-1'
    ),
  /usage period has ended/
);
