import assert from 'node:assert/strict';

import { prisma } from '../src/lib/prisma.ts';
import { BetService } from '../src/services/bet.service.ts';
import { BookmakerAccountService } from '../src/services/bookmaker-account.service.ts';
import { DepositService } from '../src/services/deposit.service.ts';

const USER_ID = 'qa_account_ledger_user';
const USER_EMAIL = 'qa-account-ledger@example.test';

const accountService = new BookmakerAccountService();
const depositService = new DepositService();
const betService = new BetService();

await cleanup();
await createUser();

try {
  await assertLedgerReplacesMovementsAndBalances();
  await assertOverAllocatedStakeIsRejected();
} finally {
  await cleanup();
}

async function assertLedgerReplacesMovementsAndBalances() {
  const account = await accountService.create(
    {
      bookmaker: 'QA Ledger Bookmaker',
      accountType: 'SPORTSBOOK',
      accountIdentifier: 'primary',
      realBalance: 100,
      bonusBalance: 0,
      freebetBalance: 0,
    },
    USER_ID
  );

  await assertAccountBalance(account.id, 100);
  await assertLedgerCount('OPENING', account.id, 1);

  await accountService.update(USER_ID, account.id, {
    bookmaker: 'QA Ledger Bookmaker Renamed',
  });
  await assertAccountBalance(account.id, 100);
  await assert.rejects(
    () =>
      accountService.update(USER_ID, account.id, {
        realBalance: 100,
      }),
    /saldos de cuenta/
  );

  const deposit = await depositService.create(
    {
      bookmakerAccountId: account.id,
      amount: 25,
      date: new Date('2026-07-01T09:00:00.000Z'),
      code: 'QA-LEDGER-DEPOSIT',
    },
    USER_ID
  );

  await assertAccountBalance(account.id, 125);
  await assertLedgerAmount('DEPOSIT', deposit.id, 25);

  const createdBatch = await betService.registerBetsBatch(
    USER_ID,
    buildBatchInput({
      accountId: account.id,
      status: 'PENDING',
      actualProfit: null,
      settledAt: null,
    })
  );
  const betId = createdBatch.legs[0].id;

  await assertAccountBalance(account.id, 105);
  await assertLedgerAmount('BET_PLACEMENT', betId, -20);
  await assertLedgerCount('BET_SETTLEMENT', betId, 0);

  await betService.updateBatch(
    USER_ID,
    createdBatch.id,
    buildBatchInput({
      accountId: account.id,
      betId,
      status: 'WON',
      actualProfit: 14.5,
      settledAt: new Date('2026-07-01T12:00:00.000Z'),
    })
  );

  await assertAccountBalance(account.id, 139.5);
  await assertLedgerAmount('BET_SETTLEMENT', betId, 34.5);

  await betService.updateBatch(
    USER_ID,
    createdBatch.id,
    buildBatchInput({
      accountId: account.id,
      betId,
      status: 'WON',
      actualProfit: 14.25,
      settledAt: new Date('2026-07-01T12:00:00.000Z'),
    })
  );

  await assertAccountBalance(account.id, 139.25);
  await assertLedgerAmount('BET_SETTLEMENT', betId, 34.25);
  await assertLedgerCount('BET_SETTLEMENT', betId, 1);

  await betService.deleteBatch(USER_ID, createdBatch.id);

  await assertAccountBalance(account.id, 125);
  await assertLedgerCount('BET_PLACEMENT', betId, 0);
  await assertLedgerCount('BET_SETTLEMENT', betId, 0);

  const ledgerEntries = await accountService.listLedgerEntries(USER_ID, {
    accountId: account.id,
    pageIndex: 0,
    pageSize: 20,
  });

  assert.equal(ledgerEntries.meta.rowCount, 2);
  assert.equal(ledgerEntries.data.length, 2);
  assert.deepEqual(
    new Set(ledgerEntries.data.map((entry) => entry.sourceType)),
    new Set(['OPENING', 'DEPOSIT'])
  );

  await assert.rejects(
    () =>
      accountService.listLedgerEntries(USER_ID, {
        accountId: 'missing_account',
        pageIndex: 0,
        pageSize: 20,
      }),
    /Bookmaker account not found/
  );
}

async function assertOverAllocatedStakeIsRejected() {
  const account = await accountService.create(
    {
      bookmaker: 'QA Ledger Over Allocation',
      accountType: 'SPORTSBOOK',
      accountIdentifier: 'primary',
      realBalance: 100,
      bonusBalance: 100,
      freebetBalance: 0,
    },
    USER_ID
  );

  await assert.rejects(
    () =>
      betService.registerBetsBatch(
        USER_ID,
        buildBatchInput({
          accountId: account.id,
          status: 'PENDING',
          actualProfit: null,
          settledAt: null,
          stakeAllocation: { real: 0, bonus: 30, freebet: 0 },
        })
      ),
    /distribución de stake/
  );
}

function buildBatchInput({
  accountId,
  betId,
  status,
  actualProfit,
  settledAt,
  stakeAllocation = { real: 20, bonus: 0, freebet: 0 },
}) {
  return {
    operation: {
      lineMode: 'SINGLE',
    },
    strategy: {
      kind: 'NONE',
    },
    calculation: {},
    events: [
      {
        eventName: 'QA Ledger Event',
        marketName: '1x2',
        eventOptions: 'TWO_OPTIONS',
      },
    ],
    legs: [
      {
        betId,
        legOrder: 0,
        bookmakerAccountId: accountId,
        selections: [{ eventIndex: 0, selection: 'Local' }],
        stake: 20,
        odds: 1.72,
        commission: 0,
        stakeAllocation,
        profit: 14.5,
        risk: -20,
        yield: 72.5,
        actualProfit,
        status,
        placedAt: new Date('2026-07-01T10:00:00.000Z'),
        settledAt,
        participations: [],
      },
    ],
    profit: 14.5,
    risk: -20,
    yield: 72.5,
  };
}

async function assertAccountBalance(accountId, expectedRealBalance) {
  const account = await prisma.bookmakerAccount.findUniqueOrThrow({
    where: { id: accountId },
  });

  assert.equal(account.realBalance, expectedRealBalance);
}

async function assertLedgerAmount(sourceType, sourceId, expectedAmount) {
  const aggregate = await prisma.bookmakerAccountLedgerEntry.aggregate({
    where: { sourceType, sourceId },
    _sum: { amount: true },
  });

  assert.equal(aggregate._sum.amount ?? 0, expectedAmount);
}

async function assertLedgerCount(sourceType, sourceId, expectedCount) {
  const count = await prisma.bookmakerAccountLedgerEntry.count({
    where: { sourceType, sourceId },
  });

  assert.equal(count, expectedCount);
}

async function createUser() {
  await prisma.user.create({
    data: {
      id: USER_ID,
      email: USER_EMAIL,
      hashedPassword: 'qa-test',
      name: 'QA Account Ledger',
    },
  });
}

async function cleanup() {
  await prisma.user.deleteMany({ where: { id: USER_ID } });
}
