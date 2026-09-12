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
- The second manual SQL integrity slice is implemented in migration
  `20260630123000_add_bet_registration_partial_indexes`. It covers partial
  unique indexes for duplicate prevention and a GIN index for `rewardIds`
  array lookups used by reward read models.

## N6 Coverage Map

| Area                                     | Current coverage                                                                                                                                          | Remaining work                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Participation kind and reward type enums | Shared schemas, service parsing, and SQL CHECKs reject invalid values.                                                                                    | Closed for the current persisted shape.                                                                                                                                         |
| `QUALIFY_TRACKING` required fields       | Service resolution and SQL CHECKs require `qualifyConditionId`, non-empty `rewardIds`, `calculationRewardId`, and null-exclusive usage relation fields.  | Closed for the current persisted shape.                                                                                                                                         |
| `REWARD_USAGE` required fields           | Service resolution and SQL CHECKs require `rewardId`, `usageTrackingId`, null-exclusive qualify fields, and reject `CASINO_SPINS` as bet usage.           | Closed for the current persisted shape.                                                                                                                                         |
| Batch strategy matrix                    | Shared schemas and SQL CHECKs validate persisted strategy, line mode, mode, dutching count, adjustment, and scenario shape.                               | Closed for the current persisted shape.                                                                                                                                         |
| Bet leg role/order                       | Shared schemas, SQL CHECKs, Prisma unique indexes, and a partial unique index cover supported roles, non-negative order, and single no-role standalone bets. | Closed for the current persisted shape.                                                                                                                                         |
| Tracking contribution cardinality        | Service validation plus partial unique indexes prevent duplicate active contributions per batch/object.                                                   | Closed for the current persisted shape.                                                                                                                                         |
| `rewardIds[]` lookup                     | Service validates IDs transactionally and a GIN index supports array membership queries.                                                                   | Closed for current read-model queries.                                                                                                                                          |
| Operational read-model counts            | Backend read-model assertions cover promotion totals, reward related counts, qualify condition tracking stats, and related activity details.              | Expand only when adding new read-model fields.                                                                                                                                  |

## Decision

Manual SQL migrations are allowed only for PostgreSQL features Prisma cannot
express. They must stay small, document the reason, and include backend
failure-mode tests. The first slice applies CHECK constraints. The second slice
applies the N6 partial unique indexes and the `rewardIds` GIN index that are
needed by current read-model queries.

## Next Recommended Integrity Slice

No remaining N6 database-integrity work is planned for the MVP. Reopen this
audit only when adding new participation shapes, new array lookups, or new
direct database write paths.
