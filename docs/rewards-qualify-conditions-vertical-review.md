# Rewards And Qualification Conditions Vertical Review

Date: 2026-05-24

## Scope

This pass reviewed the lifecycle/structure vertical formed by:

- `/rewards`
- `/rewards/[id]`
- `/rewards/new/from-phase/[phaseId]`
- `/qualify-conditions`
- `/qualify-conditions/[id]`
- `/qualify-conditions/new/from-reward/[rewardId]`

No matched-betting calculation scenarios were added in this phase.

## Implemented

- `reward.getById`, `reward.update`, and `reward.delete` now validate user
  ownership inside the reward service instead of relying on router-side
  assumptions.
- Repeated backend service helpers for lifecycle messages, disabled status
  checks, nullable date sorting, timeframe anchor resolution, and reward/
  condition status date mapping were extracted into shared service helpers.
- `/rewards` was split from one large page component into reusable list
  modules:
  - `RewardFiltersToolbar`
  - `RewardActions`
  - `RewardMobileRow`
  - `reward-table-columns`
  - `reward-list.types`
- `/qualify-conditions` was split from one large operational table into reusable
  modules:
  - `QualifyConditionFiltersToolbar`
  - `QualifyConditionActions`
  - `QualifyConditionMobileRow`
  - `QualifyConditionTrackingPanel`
  - `qualify-condition-table.types`
- Contextual condition creation from a reward now returns to the reward detail
  instead of the global condition list.
- Contextual condition creation displays the reward type with the user-facing
  label instead of the raw enum value.
- Create forms no longer show persisted tracking lock copy before the entity
  exists.
- Reward and condition copy was tightened around user-facing terminology:
  `recompensa`, `condición de calificación`, `Freebet`, `Conversión estimada
  (%)`, and `Sólo primer depósito`.

## Runtime QA

Chrome DevTools MCP was used for runtime validation.

Validated:

- rewards index on desktop and narrow viewport
- qualification conditions index on desktop and narrow viewport
- reward detail save
- qualification condition detail save
- contextual reward creation from a phase
- contextual qualification condition creation from a reward
- blocked contextual actions expose one visible reason through the action
  description
- 1920px desktop table wrappers expand to the workspace without default
  horizontal scroll
- narrow viewport does not create document-level horizontal overflow
- fixed form action bars remain visible on narrow viewport

QA data created through the UI:

- Reward: `hrtojl6j30jh4dwsgyrngcsr`
- Qualification condition: `xb4vwmxn9ohcq3rqgzeuoaji`

Network requests observed during the runtime pass returned `200`. Console output
only showed Next.js Fast Refresh development logs.

## Deferred

- `RewardService` remains above the preferred 800-line review threshold. This
  pass reduced repeated helper code and fixed ownership, but the reward update
  transaction still contains a large cohesive subflow for condition sync,
  lifecycle validation, anchor resolution, and orphan cleanup. Split that only
  when the next change touches that transaction again.
- Related tracking tables are acceptable for the current data volume. Revisit
  only if real scenarios expose ordering, grouping, or readability issues.
- Dark theme and global palette standardization remain outside this vertical and
  should be handled as a later visual-system pass.

## Result

The Rewards and Qualification Conditions vertical is acceptable for the private
MVP baseline.
