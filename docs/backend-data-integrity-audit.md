# Backend Data Integrity Audit

## Scope

Current audit for bet registration persistence integrity. This document maps the
manual SQL constraint inventory from `docs/bet-registration-implementation-plan.md`
section N6 to the current Prisma/schema/service/test coverage.

## Current Status

- Prisma covers core relations, cascades, basic indexes, and the unique
  constraints expressible in the Prisma schema.
- Shared schemas and backend services cover most enum values, contextual
  ownership, scenario shape, participation shape, and lifecycle guards at the
  application boundary.
- Backend assertions now cover bet registration persistence/tracking lifecycle
  and promotional read-model aggregation for promotions, rewards, and qualify
  conditions.
- The first manual SQL integrity slice is implemented in migration
  `20260630120000_add_bet_registration_integrity_checks`. It covers CHECK
  constraints for bet registration strategy shape, bet leg role/order, and bet
  participation kind/type-specific shape.
- Partial unique and GIN constraints from N6 remain unapplied. They remain
  defense-in-depth/performance work, not active functional behavior.

## N6 Coverage Map

| Area                                     | Current coverage                                                                                                                                          | Remaining work                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Participation kind and reward type enums | Shared schemas, service parsing, and SQL CHECKs reject invalid values.                                                                                    | Closed for the current persisted shape.                                                                                                                                         |
| `QUALIFY_TRACKING` required fields       | Service resolution and SQL CHECKs require `qualifyConditionId`, non-empty `rewardIds`, `calculationRewardId`, and null-exclusive usage relation fields.  | Closed for the current persisted shape.                                                                                                                                         |
| `REWARD_USAGE` required fields           | Service resolution and SQL CHECKs require `rewardId`, `usageTrackingId`, null-exclusive qualify fields, and reject `CASINO_SPINS` as bet usage.           | Closed for the current persisted shape.                                                                                                                                         |
| Batch strategy matrix                    | Shared schemas and SQL CHECKs validate persisted strategy, line mode, mode, dutching count, adjustment, and scenario shape.                               | Closed for the current persisted shape.                                                                                                                                         |
| Bet leg role/order                       | Shared schemas and SQL CHECKs cover supported roles and non-negative order. Prisma has `@@unique([batchId, legRole])` and `@@unique([batchId, legOrder])`. | Prisma unique on nullable `legRole` is not equivalent to the planned partial index for no-role single-leg batches on all databases; keep service validation as source of truth. |
| Tracking contribution cardinality        | Service controls contextual participation creation and updates.                                                                                           | Add partial unique indexes for one active contribution per batch/object if direct database writes must be defended.                                                             |
| `rewardIds[]` lookup                     | Service validates IDs transactionally.                                                                                                                    | Add GIN index only if query volume justifies it; not needed for v1 correctness.                                                                                                 |
| Operational read-model counts            | Backend read-model assertions cover promotion totals, reward related counts, qualify condition tracking stats, and related activity details.              | Expand only when adding new read-model fields.                                                                                                                                  |

## Decision

Manual SQL migrations are allowed only for PostgreSQL features Prisma cannot
express. They must stay small, document the reason, and include backend
failure-mode tests. The first slice applies only CHECK constraints; it
intentionally does not apply partial unique or GIN indexes.

## Next Recommended Integrity Slice

1. Reassess partial unique indexes after confirming the current service-level
   transition flows cannot be broken by intermediate update states.
2. Add the GIN index for `rewardIds` only if query plans or production-like data
   show it is needed.
