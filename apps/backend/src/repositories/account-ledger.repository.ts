import type { Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';

export type AccountLedgerEntryInput = {
  userId: string;
  bookmakerAccountId: string;
  wallet: string;
  amount: number;
  sourceType: string;
  sourceId: string;
  occurredAt: Date;
  metadata?: Prisma.InputJsonValue;
};

export class AccountLedgerRepository {
  async findManyForAccount(
    userId: string,
    bookmakerAccountId: string,
    params: {
      skip?: number;
      take?: number;
    } = {},
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.bookmakerAccountLedgerEntry.findMany({
      where: {
        userId,
        bookmakerAccountId,
      },
      orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
      skip: params.skip,
      take: params.take,
    });
  }

  async countForAccount(
    userId: string,
    bookmakerAccountId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.bookmakerAccountLedgerEntry.count({
      where: {
        userId,
        bookmakerAccountId,
      },
    });
  }

  async findBySource(
    sourceType: string,
    sourceId: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.bookmakerAccountLedgerEntry.findMany({
      where: {
        sourceType,
        sourceId,
      },
    });
  }

  async replaceSourceEntries(
    sourceType: string,
    sourceId: string,
    entries: AccountLedgerEntryInput[],
    tx: Prisma.TransactionClient = prisma
  ) {
    await tx.bookmakerAccountLedgerEntry.deleteMany({
      where: {
        sourceType,
        sourceId,
      },
    });

    if (entries.length === 0) {
      return;
    }

    await tx.bookmakerAccountLedgerEntry.createMany({
      data: entries,
    });
  }

  async incrementAccountWallet(
    bookmakerAccountId: string,
    wallet: string,
    amountDelta: number,
    tx: Prisma.TransactionClient = prisma
  ): Promise<number> {
    if (amountDelta === 0) {
      return 0;
    }

    const data =
      wallet === 'BONUS'
        ? { bonusBalance: { increment: amountDelta } }
        : wallet === 'FREEBET'
          ? { freebetBalance: { increment: amountDelta } }
          : { realBalance: { increment: amountDelta } };

    const result = await tx.bookmakerAccount.updateMany({
      where: { id: bookmakerAccountId },
      data,
    });

    return result.count;
  }
}
