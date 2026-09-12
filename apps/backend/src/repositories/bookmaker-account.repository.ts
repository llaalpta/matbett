/**
 * Bookmaker Account Repository
 * Handles data access for bookmaker accounts using Prisma
 */

import { Prisma } from '@prisma/client';

import { prisma } from '../lib/prisma.js';

export class BookmakerAccountRepository {
  async findMany(
    userId: string,
    options?: {
      where?: Prisma.BookmakerAccountWhereInput;
      orderBy?: Prisma.BookmakerAccountOrderByWithRelationInput;
      skip?: number;
      take?: number;
    },
    tx: Prisma.TransactionClient = prisma
  ) {
    const where: Prisma.BookmakerAccountWhereInput = {
      userId,
      ...(options?.where ?? {}),
    };

    return tx.bookmakerAccount.findMany({
      where,
      orderBy: options?.orderBy ?? { bookmaker: 'asc' },
      skip: options?.skip,
      take: options?.take,
    });
  }

  async count(
    userId: string,
    where: Prisma.BookmakerAccountWhereInput = {},
    tx: Prisma.TransactionClient = prisma
  ) {
    const resolvedWhere: Prisma.BookmakerAccountWhereInput = {
      userId,
      ...where,
    };

    return tx.bookmakerAccount.count({ where: resolvedWhere });
  }

  async countPromotionsByAccount(
    userId: string,
    accountIds: string[],
    tx: Prisma.TransactionClient = prisma
  ) {
    if (accountIds.length === 0) {
      return [];
    }

    return tx.promotion.groupBy({
      by: ['bookmakerAccountId'],
      where: {
        userId,
        bookmakerAccountId: { in: accountIds },
      },
      _count: { _all: true },
    });
  }

  async countDepositsByAccount(
    userId: string,
    accountIds: string[],
    tx: Prisma.TransactionClient = prisma
  ) {
    if (accountIds.length === 0) {
      return [];
    }

    return tx.deposit.groupBy({
      by: ['bookmakerAccountId'],
      where: {
        userId,
        bookmakerAccountId: { in: accountIds },
      },
      _count: { _all: true },
    });
  }

  async countBetsByAccount(
    userId: string,
    accountIds: string[],
    tx: Prisma.TransactionClient = prisma
  ) {
    if (accountIds.length === 0) {
      return [];
    }

    return tx.bet.groupBy({
      by: ['bookmakerAccountId'],
      where: {
        userId,
        bookmakerAccountId: { in: accountIds },
      },
      _count: { _all: true },
    });
  }

  async findDistinctBetBatchesByAccount(
    userId: string,
    accountIds: string[],
    tx: Prisma.TransactionClient = prisma
  ) {
    if (accountIds.length === 0) {
      return [];
    }

    return tx.bet.findMany({
      where: {
        userId,
        bookmakerAccountId: { in: accountIds },
      },
      distinct: ['bookmakerAccountId', 'batchId'],
      select: {
        bookmakerAccountId: true,
        batchId: true,
      },
    });
  }

  async findById(id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.bookmakerAccount.findUnique({
      where: { id },
    });
  }

  async findByIdForUser(userId: string, id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.bookmakerAccount.findFirst({
      where: {
        id,
        userId,
      },
    });
  }

  async findByUserBookmakerAndIdentifier(
    userId: string,
    bookmaker: string,
    accountIdentifier: string,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.bookmakerAccount.findFirst({
      where: {
        userId,
        bookmaker,
        accountIdentifier,
      },
    });
  }

  async create(data: Prisma.BookmakerAccountCreateInput, tx: Prisma.TransactionClient = prisma) {
    return tx.bookmakerAccount.create({
      data,
    });
  }

  async update(
    id: string,
    data: Prisma.BookmakerAccountUpdateInput,
    tx: Prisma.TransactionClient = prisma
  ) {
    return tx.bookmakerAccount.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, tx: Prisma.TransactionClient = prisma) {
    return tx.bookmakerAccount.delete({
      where: { id },
    });
  }
}
