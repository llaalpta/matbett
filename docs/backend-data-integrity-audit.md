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
- Manual SQL CHECK, partial unique, and GIN constraints from N6 have not been
  implemented as migrations. They remain defense-in-depth work, not active
  functional behavior.

## N6 Coverage Map

| Area                                     | Current coverage                                                                                                                                          | Remaining work                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Participation kind and reward type enums | Shared schemas and service parsing reject invalid API payloads.                                                                                           | Add SQL CHECKs for bypass protection.                                                                                                                                           |
| `QUALIFY_TRACKING` required fields       | Service resolution requires `qualifyConditionId`, `rewardIds`, and `calculationRewardId`; backend tests cover valid and blocked contexts.                 | Add SQL CHECKs for required/null-exclusive fields.                                                                                                                              |
| `REWARD_USAGE` required fields           | Service resolution requires `rewardId` and `usageTrackingId`; backend tests cover valid usage and blocked contexts.                                       | Add SQL CHECKs for required/null-exclusive fields.                                                                                                                              |
| Batch strategy matrix                    | Shared bet schemas validate supported strategy, line mode, mode, dutching count, and adjustment combinations.                                             | Add SQL CHECKs for persisted defense-in-depth.                                                                                                                                  |
| Bet leg role/order                       | Shared schemas and service validation cover supported roles and leg shape. Prisma has `@@unique([batchId, legRole])` and `@@unique([batchId, legOrder])`. | Prisma unique on nullable `legRole` is not equivalent to the planned partial index for no-role single-leg batches on all databases; keep service validation as source of truth. |
| Tracking contribution cardinality        | Service controls contextual participation creation and updates.                                                                                           | Add partial unique indexes for one active contribution per batch/object if direct database writes must be defended.                                                             |
| `rewardIds[]` lookup                     | Service validates IDs transactionally.                                                                                                                    | Add GIN index only if query volume justifies it; not needed for v1 correctness.                                                                                                 |
| Operational read-model counts            | Backend read-model assertions cover promotion totals, reward related counts, qualify condition tracking stats, and related activity details.              | Expand only when adding new read-model fields.                                                                                                                                  |

## Decision

Do not introduce manual SQL migrations in the current hardening phase. The next
integrity phase should first choose a migration policy for manual SQL constraints
with Prisma 7, then implement the highest-value constraints in a small migration
with rollback instructions and backend tests that prove the intended failure
modes.

## Next Recommended Integrity Slice

1. Add SQL CHECKs for `bet_participations.kind`, required fields by kind, and
   null-exclusive fields by kind.
2. Add SQL CHECKs for `bet_registration_batches` strategy matrix.
3. Reassess partial unique indexes after confirming the current service-level
   transition flows cannot be broken by intermediate update states.
4. Add the GIN index for `rewardIds` only if query plans or production-like data
   show it is needed.
