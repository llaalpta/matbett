# Bets Vertical Review

## Objective

Phase 2 reviews bets as the first full MVP cleanup vertical. Bets cover
standalone operations, promotional context, calculation summaries, form
synchronization, shared schema validation, and backend transactional workflows.

This phase does not add matched-betting scenarios and does not change public API,
Prisma, or shared schema contracts unless a concrete bug requires it.

## Product Shape

- `/bets` is the flat operational list of registered apuestas.
- `/bets/batches` is the aggregated operation list.
- `/bets/new` registers a standalone operation or an operation with optional
  promotional context.
- `/bets/new/from-qualify-condition/[qualifyConditionId]` starts a contextual
  operation for a condición de calificación.
- `/bets/new/from-reward/[rewardId]` starts a contextual operation for reward
  usage.
- `/bets/batches/[id]` is the detail/review route.
- `/bets/[id]` is the edit route for an existing operation.

The main user is an expert operator. The primary UI should stay dense and fast,
with guidance available through tooltips, confirmations, and progressive
disclosure rather than visible explanatory copy.

## Classification

### Keep

- `PageContent fitViewport` plus `DataTable fitViewport` on `/bets` and
  `/bets/batches`.
- `BetBatchForm` shell plus `BetBatchFormContent` composition.
- Shared schema validation in `packages/shared/src/schemas/bet.schema.ts`.
- Scenario catalogue and compatibility helpers in
  `packages/shared/src/schemas/bet-scenarios.ts`.
- Backend `router -> service -> repository/transformer` ownership.
- `TrackingService` as the recalculation boundary after bet mutations.

### Extract

- List metric rendering is now centralized in `BetMetricValue` so flat lists,
  batch lists, detail, and related tracking tables use one tone/density pattern.
- Large list files remain candidates for future extraction of filters, action
  cells, and mobile rows into feature-scoped components when the same structure
  is reused by Deposits.
- `useBetBatchSummaryLogic` should be the next calculation cleanup target:
  pure formula helpers can move out of the hook while RHF synchronization stays
  inside the hook.
- `BetService` private subflows should continue moving toward smaller cohesive
  helpers if more business rules are added.

### Move

- Keep domain calculations out of JSX. Formula-like helpers should not move into
  route/page components.
- Keep backend business validation in `BetService`, not transformers.

### Rewrite Small

- Bet create/edit now uses shared `FormActionBar` and page-level action-bar
  reserve, matching the rest of operational forms.
- User-facing copy should keep replacing technical terms such as `batch`, `leg`,
  `scenario`, `reward`, `QC`, or `QT` with operación, apuesta, cobertura,
  recompensa, and condición de calificación.

### Defer

- Splitting `packages/shared/src/schemas/bet.schema.ts` is deferred because it
  has high blast radius and currently acts as the shared contract boundary.
- Adding or validating remaining calculation scenarios is deferred to
  `docs/bet-registration-implementation-plan.md` after MVP cleanup verticals.
- Automated tests remain deferred by project decision; manual runtime coverage is
  required for this phase.

## Runtime Pass

Closed with Chrome DevTools MCP on 2026-05-23:

- `/bets` desktop and mobile: no horizontal overflow; mobile navigation keeps
  Apuestas visible.
- `/bets/batches` desktop and mobile: no horizontal overflow; terminology shows
  `Beneficio`, `Riesgo`, `Sin promoción`, and `lay no igualada`.
- `/bets/new` desktop and mobile: shared fixed action bar renders correctly and
  final form content stays clear of the bar.
- `/bets/batches/[id]` with `cmpgyfu7g0000d0ib4h2nkcoc`: detail page keeps the
  operational section/table structure and no horizontal overflow.
- `/bets/[id]` with `cmpgyfu7g0000d0ib4h2nkcoc`: edit form loads with the
  shared fixed action bar and no horizontal overflow.
- Console showed only Fast Refresh/React DevTools development messages.
- Relevant document and tRPC fetches returned 200.

No new QA mutation was created during this pass; existing QA records from the
previous runtime review were used for real ids and contextual data.

## Close Criteria

- `pnpm ts`
- `pnpm lint`
- `pnpm --recursive format:check`
- `git diff --check`
- Chrome DevTools MCP runtime pass or explicit blocker documented in backlog.
