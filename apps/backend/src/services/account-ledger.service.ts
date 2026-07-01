import type { BalanceWallet } from '@matbett/shared';
import { roundMoney } from '@matbett/shared';
import type { Prisma } from '@prisma/client';

import {
  AccountLedgerRepository,
  type AccountLedgerEntryInput,
} from '../repositories/account-ledger.repository.js';
import { BadRequestError } from '../utils/errors.js';
import { toInputJson } from '../utils/prisma-json.js';

type LedgerMovementInput = {
  userId: string;
  bookmakerAccountId: string;
  wallet: BalanceWallet;
  amount: number;
  sourceType: string;
  sourceId: string;
  occurredAt: Date;
  metadata?: Record<string, unknown>;
};

type BalanceDeltaKey = `${string}:${BalanceWallet}`;

export class AccountLedgerService {
  private readonly repository: AccountLedgerRepository;

  constructor() {
    this.repository = new AccountLedgerRepository();
  }

  async replaceSourceMovements(
    tx: Prisma.TransactionClient,
    sourceType: string,
    sourceId: string,
    movements: LedgerMovementInput[]
  ): Promise<void> {
    const existing = await this.repository.findBySource(sourceType, sourceId, tx);
    const deltas = new Map<
      BalanceDeltaKey,
      { accountId: string; wallet: BalanceWallet; amount: number }
    >();

    for (const entry of existing) {
      addDelta(deltas, entry.bookmakerAccountId, parseBalanceWallet(entry.wallet), -entry.amount);
    }

    const nextEntries: AccountLedgerEntryInput[] = movements
      .filter((movement) => roundMoney(movement.amount) !== 0)
      .map((movement) => {
        const amount = roundMoney(movement.amount);
        addDelta(deltas, movement.bookmakerAccountId, movement.wallet, amount);

        return {
          userId: movement.userId,
          bookmakerAccountId: movement.bookmakerAccountId,
          wallet: movement.wallet,
          amount,
          sourceType: movement.sourceType,
          sourceId: movement.sourceId,
          occurredAt: movement.occurredAt,
          metadata: movement.metadata ? toInputJson(movement.metadata) : undefined,
        };
      });

    await this.repository.replaceSourceEntries(sourceType, sourceId, nextEntries, tx);

    for (const delta of deltas.values()) {
      const amountDelta = roundMoney(delta.amount);
      if (amountDelta === 0) {
        continue;
      }

      const updatedCount = await this.repository.incrementAccountWallet(
        delta.accountId,
        delta.wallet,
        amountDelta,
        tx
      );

      if (updatedCount === 0) {
        throw new BadRequestError(`Bookmaker account ${delta.accountId} not found.`);
      }
    }
  }
}

function parseBalanceWallet(value: string): BalanceWallet {
  if (value === 'REAL' || value === 'BONUS' || value === 'FREEBET') {
    return value;
  }

  throw new BadRequestError(`Unknown balance wallet ${value}.`);
}

function addDelta(
  deltas: Map<BalanceDeltaKey, { accountId: string; wallet: BalanceWallet; amount: number }>,
  accountId: string,
  wallet: BalanceWallet,
  amount: number
) {
  const key: BalanceDeltaKey = `${accountId}:${wallet}`;
  const current = deltas.get(key);

  if (!current) {
    deltas.set(key, { accountId, wallet, amount });
    return;
  }

  current.amount = roundMoney(current.amount + amount);
}
