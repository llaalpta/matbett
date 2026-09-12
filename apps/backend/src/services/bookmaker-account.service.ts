import {
  AccountLedgerEntrySchema,
  type AccountLedgerEntry,
  type AccountLedgerListInput,
  type BookmakerAccount,
  type BookmakerAccountEntity,
  type BookmakerAccountListInput,
  type PaginatedResponse,
  UpdateBookmakerAccountInputSchema,
} from '@matbett/shared';
import { AppError, BadRequestError } from '../utils/errors.js';
import type { IBookmakerAccountService } from '@matbett/api';

import { BookmakerAccountRepository } from '../repositories/bookmaker-account.repository.js';
import {
  toBookmakerAccountCreateInput,
  toBookmakerAccountUpdateInput,
  toBookmakerAccountEntity,
} from '../lib/transformers/bookmaker-account.transformer.js';
import { prisma } from '../lib/prisma.js';
import type { Prisma } from '@prisma/client';
import { AccountLedgerRepository } from '../repositories/account-ledger.repository.js';
import { AccountLedgerService } from './account-ledger.service.js';

/**
 * Service for managing Bookmaker Accounts
 */
export class BookmakerAccountService implements IBookmakerAccountService {
  private readonly repository: BookmakerAccountRepository;
  private readonly ledgerRepository: AccountLedgerRepository;
  private readonly ledgerService: AccountLedgerService;

  constructor() {
    this.repository = new BookmakerAccountRepository();
    this.ledgerRepository = new AccountLedgerRepository();
    this.ledgerService = new AccountLedgerService();
  }

  /**
   * Lists bookmaker accounts for a user with pagination
   */
  async list(
    userId: string,
    input: BookmakerAccountListInput
  ): Promise<PaginatedResponse<BookmakerAccountEntity>> {
    const { pageIndex, pageSize, sorting, globalFilter, columnFilters } = input;
    const where: Prisma.BookmakerAccountWhereInput = {};

    const accountTypeFilter = columnFilters?.find((filter) => filter.id === 'accountType');
    if (typeof accountTypeFilter?.value === 'string' && accountTypeFilter.value !== 'ALL') {
      where.accountType = accountTypeFilter.value;
    }

    if (globalFilter?.trim()) {
      const search = globalFilter.trim();
      where.OR = [
        { bookmaker: { contains: search, mode: 'insensitive' } },
        { accountIdentifier: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Default sorting by operator name asc
    let orderBy: Prisma.BookmakerAccountOrderByWithRelationInput = { bookmaker: 'asc' };

    if (sorting && sorting.length > 0 && sorting[0]) {
      const { id, desc } = sorting[0];
      const direction = desc ? 'desc' : 'asc';
      // Allow sorting by valid fields
      if (
        [
          'bookmaker',
          'accountType',
          'accountIdentifier',
          'realBalance',
          'bonusBalance',
          'freebetBalance',
          'updatedAt',
        ].includes(id)
      ) {
        orderBy = { [id]: direction };
      }
    }

    const [accounts, total] = await prisma.$transaction(async (tx) => {
      const dataPromise = this.repository.findMany(
        userId,
        {
          where,
          orderBy,
          skip: pageIndex * pageSize,
          take: pageSize,
        },
        tx
      );

      const countPromise = this.repository.count(userId, where, tx);

      return Promise.all([dataPromise, countPromise]);
    });

    const accountIds = accounts.map((account) => account.id);
    const [promotionCounts, depositCounts, betCounts, distinctBetBatches] =
      await prisma.$transaction(async (tx) =>
        Promise.all([
          this.repository.countPromotionsByAccount(userId, accountIds, tx),
          this.repository.countDepositsByAccount(userId, accountIds, tx),
          this.repository.countBetsByAccount(userId, accountIds, tx),
          this.repository.findDistinctBetBatchesByAccount(userId, accountIds, tx),
        ])
      );

    const promotionCountByAccount = new Map(
      promotionCounts.map((entry) => [entry.bookmakerAccountId, entry._count._all])
    );
    const depositCountByAccount = new Map(
      depositCounts.map((entry) => [entry.bookmakerAccountId, entry._count._all])
    );
    const betCountByAccount = new Map(
      betCounts.map((entry) => [entry.bookmakerAccountId, entry._count._all])
    );
    const betBatchCountByAccount = new Map<string, number>();

    for (const batch of distinctBetBatches) {
      betBatchCountByAccount.set(
        batch.bookmakerAccountId,
        (betBatchCountByAccount.get(batch.bookmakerAccountId) ?? 0) + 1
      );
    }

    const accountEntities = accounts.map((account) => ({
      ...toBookmakerAccountEntity(account),
      stats: {
        promotionCount: promotionCountByAccount.get(account.id) ?? 0,
        depositCount: depositCountByAccount.get(account.id) ?? 0,
        betCount: betCountByAccount.get(account.id) ?? 0,
        betBatchCount: betBatchCountByAccount.get(account.id) ?? 0,
      },
    }));
    const pageCount = Math.ceil(total / pageSize);

    return {
      data: accountEntities,
      meta: {
        pageCount,
        rowCount: total,
        pageIndex,
        pageSize,
      },
    };
  }

  /**
   * Gets a single bookmaker account by ID
   */
  async getById(userId: string, id: string): Promise<BookmakerAccountEntity | null> {
    const account = await this.repository.findByIdForUser(userId, id);

    if (!account) {
      return null;
    }

    return toBookmakerAccountEntity(account);
  }

  async listLedgerEntries(
    userId: string,
    input: AccountLedgerListInput
  ): Promise<PaginatedResponse<AccountLedgerEntry>> {
    const account = await this.repository.findByIdForUser(userId, input.accountId);
    if (!account) {
      throw new AppError('Bookmaker account not found', 404);
    }

    const [rows, total] = await prisma.$transaction(async (tx) =>
      Promise.all([
        this.ledgerRepository.findManyForAccount(
          userId,
          input.accountId,
          {
            skip: input.pageIndex * input.pageSize,
            take: input.pageSize,
          },
          tx
        ),
        this.ledgerRepository.countForAccount(userId, input.accountId, tx),
      ])
    );

    return {
      data: rows.map((row) => AccountLedgerEntrySchema.parse(row)),
      meta: {
        pageCount: Math.ceil(total / input.pageSize),
        rowCount: total,
        pageIndex: input.pageIndex,
        pageSize: input.pageSize,
      },
    };
  }

  /**
   * Creates a new bookmaker account
   */
  async create(data: BookmakerAccount, userId: string): Promise<BookmakerAccountEntity> {
    const existing = await this.repository.findByUserBookmakerAndIdentifier(
      userId,
      data.bookmaker,
      data.accountIdentifier
    );

    if (existing) {
      throw new BadRequestError(
        `Account ${data.bookmaker} (${data.accountIdentifier}) already exists for this user.`
      );
    }

    const newAccount = await prisma.$transaction(async (tx) => {
      const prismaData = toBookmakerAccountCreateInput(
        {
          ...data,
          realBalance: 0,
          bonusBalance: 0,
          freebetBalance: 0,
        },
        userId
      );
      const account = await this.repository.create(prismaData, tx);

      await this.ledgerService.replaceSourceMovements(tx, 'OPENING', account.id, [
        {
          userId,
          bookmakerAccountId: account.id,
          wallet: 'REAL',
          amount: data.realBalance,
          sourceType: 'OPENING',
          sourceId: account.id,
          occurredAt: account.createdAt,
          metadata: { reason: 'Saldo inicial' },
        },
        {
          userId,
          bookmakerAccountId: account.id,
          wallet: 'BONUS',
          amount: data.bonusBalance,
          sourceType: 'OPENING',
          sourceId: account.id,
          occurredAt: account.createdAt,
          metadata: { reason: 'Saldo inicial' },
        },
        {
          userId,
          bookmakerAccountId: account.id,
          wallet: 'FREEBET',
          amount: data.freebetBalance,
          sourceType: 'OPENING',
          sourceId: account.id,
          occurredAt: account.createdAt,
          metadata: { reason: 'Saldo inicial' },
        },
      ]);

      const refreshed = await this.repository.findByIdForUser(userId, account.id, tx);
      if (!refreshed) {
        throw new AppError('Bookmaker account not found after create', 404);
      }

      return refreshed;
    });

    return toBookmakerAccountEntity(newAccount);
  }

  /**
   * Updates an existing bookmaker account
   */
  async update(
    userId: string,
    id: string,
    data: Partial<BookmakerAccount>
  ): Promise<BookmakerAccountEntity> {
    const existing = await this.repository.findByIdForUser(userId, id);

    if (!existing) {
      throw new AppError('Bookmaker account not found', 404);
    }

    assertBalanceFieldsNotProvided(data);
    const validatedData = UpdateBookmakerAccountInputSchema.parse({ id, data }).data;

    const nextBookmaker = validatedData.bookmaker ?? existing.bookmaker;
    const nextAccountIdentifier = validatedData.accountIdentifier ?? existing.accountIdentifier;

    if (
      nextBookmaker !== existing.bookmaker ||
      nextAccountIdentifier !== existing.accountIdentifier
    ) {
      const duplicate = await this.repository.findByUserBookmakerAndIdentifier(
        existing.userId,
        nextBookmaker,
        nextAccountIdentifier
      );

      if (duplicate && duplicate.id !== id) {
        throw new BadRequestError(
          `Account ${nextBookmaker} (${nextAccountIdentifier}) already exists for this user.`
        );
      }
    }

    // Transform to Prisma format
    const prismaData = toBookmakerAccountUpdateInput(validatedData);

    // Update in DB
    const updated = await this.repository.update(id, prismaData);

    return toBookmakerAccountEntity(updated);
  }

  /**
   * Deletes a bookmaker account
   */
  async delete(userId: string, id: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const existing = await this.repository.findByIdForUser(userId, id, tx);

      if (!existing) {
        throw new AppError('Bookmaker account not found', 404);
      }

      const [promotionCounts, depositCounts, betCounts] = await Promise.all([
        this.repository.countPromotionsByAccount(userId, [id], tx),
        this.repository.countDepositsByAccount(userId, [id], tx),
        this.repository.countBetsByAccount(userId, [id], tx),
      ]);

      const promotionCount = promotionCounts[0]?._count._all ?? 0;
      const depositCount = depositCounts[0]?._count._all ?? 0;
      const betCount = betCounts[0]?._count._all ?? 0;

      if (promotionCount > 0 || depositCount > 0 || betCount > 0) {
        throw new BadRequestError(
          `No se puede eliminar la cuenta porque tiene registros relacionados: ${promotionCount} promociones, ${betCount} apuestas y ${depositCount} depósitos. Elimina o reasigna esos registros primero.`
        );
      }

      await this.repository.delete(id, tx);
    });
  }
}

function assertBalanceFieldsNotProvided(data: Partial<BookmakerAccount>) {
  if (
    data.realBalance !== undefined ||
    data.bonusBalance !== undefined ||
    data.freebetBalance !== undefined
  ) {
    throw new BadRequestError(
      'Los saldos de cuenta se modifican desde movimientos contables, no editando la cuenta directamente.'
    );
  }
}
