import { z } from "zod";

import { PaginationInputSchema } from "./pagination.schema.js";

const EntityIdSchema = z.string().min(1);
export const BalanceWalletSchema = z.enum(["REAL", "BONUS", "FREEBET"]);

export const StakeAllocationSchema = z
  .object({
    real: z.number().min(0).default(0),
    bonus: z.number().min(0).default(0),
    freebet: z.number().min(0).default(0),
  })
  .default({ real: 0, bonus: 0, freebet: 0 });

export const LedgerSourceTypeSchema = z.enum([
  "OPENING",
  "DEPOSIT",
  "BET_PLACEMENT",
  "BET_SETTLEMENT",
]);

export const AccountLedgerEntrySchema = z.object({
  id: EntityIdSchema,
  userId: EntityIdSchema,
  bookmakerAccountId: EntityIdSchema,
  wallet: BalanceWalletSchema,
  amount: z.number(),
  sourceType: LedgerSourceTypeSchema,
  sourceId: z.string().min(1),
  occurredAt: z.date(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const AccountLedgerListInputSchema = PaginationInputSchema.extend({
  accountId: EntityIdSchema,
});

export type BalanceWallet = z.infer<typeof BalanceWalletSchema>;
export type StakeAllocation = z.infer<typeof StakeAllocationSchema>;
export type LedgerSourceType = z.infer<typeof LedgerSourceTypeSchema>;
export type AccountLedgerEntry = z.infer<typeof AccountLedgerEntrySchema>;
export type AccountLedgerListInput = z.infer<
  typeof AccountLedgerListInputSchema
>;
