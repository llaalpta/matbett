# MVP Domain and Architecture Baseline

This document is the current baseline for finishing the MVP without growing the
codebase in the wrong direction. It complements `docs/mvp-cleanup-strategy.md`
and `docs/bet-registration-implementation-plan.md`.

## Product Boundary

MatBett is an operational tool for tracking betting promotions, real bets,
deposits, rewards, qualification conditions, accounts, and balance movements.
The MVP should optimize for accuracy, traceability, compact workflows, and
clear operational feedback.

The domain has three separate layers:

- Structural promotion model: promotion -> phase -> reward -> qualification
  condition.
- Operational activity: bet operation, bet leg, deposit, reward usage, and
  qualification tracking.
- Accounting support: bookmaker account, wallet balance, ledger entry, and
  auditable balance movement.

Do not collapse these layers in UI, service code, or shared schemas. A bet or
deposit can exist without promotion context. Promotion context is added through
participation records, not by making the bet or deposit owned by a promotion.

## Current Source of Truth

- Shared package: schemas, scenario catalog, calculation engine, lifecycle
  helpers, and pure accounting helpers.
- Backend service layer: ownership checks, transactional orchestration,
  lifecycle enforcement, tracking recalculation, and ledger movement creation.
- Backend repositories: persistence access patterns only.
- Backend transformers: Prisma/DTO shape mapping only.
- Frontend domain hooks: React Hook Form wiring, UI state, and delegation to
  shared/domain helpers.
- Frontend components: rendering and interaction surfaces only.

If a rule affects money, lifecycle, participation, tracking, or ledger state,
it does not belong only in JSX.

## Reusable Frontend Foundation

The reusable base for future app work is:

- `PageContent` for page workspace, viewport fit, and fixed action-bar reserve.
- `DataTable` for operational tables, column meta, table width modes, embedded
  variants, mobile rows, empty states, action cells, and pagination.
- `FormActionBar`, `FormSectionCard`, and `FormFieldGrid` for full-page forms.
- `OperationalSection`, `OperationalList`, `OperationalEmptyState`,
  `StatusBadge`, `TableMetricValue`, and `compactTableCellClassName` for common
  operational surfaces.
- Feature modules under `components/molecules/<domain>` for composed UI that is
  not generic enough to become an atom or UI primitive.
- Domain hooks under `hooks/domain/<domain>` for cohesive form and interaction
  logic.

New screens should start from these primitives before adding local wrappers.

## Backend Boundary Rules

- Router methods stay thin and delegate to services.
- Services parse shared schemas at boundaries and own business decisions.
- Repositories do not decide lifecycle, permissions, tracking, or ledger logic.
- Transformers do not decide business behavior.
- A business operation that writes related records must stay inside one
  transaction.
- Repeated write subflows should become private service helpers before a service
  method grows through copied loops.

## Active Hotspots

These files are acceptable for MVP, but should be treated carefully:

- `packages/shared/src/domain/bets/bet.schema.ts`: large because it carries the
  bet registration contract. Split only by stable schema families, not by small
  convenience.
- `apps/backend/src/services/bet.service.ts`: still the biggest orchestrator.
  Keep future changes as cohesive private helpers or clearly bounded services.
- `apps/backend/src/transformers/promotion.transformer.ts`: large read-model
  transformer. Do not add business decisions here.
- `apps/frontend/src/components/ui/data-table.tsx`: reusable table primitive.
  Refactor only with regression checks across primary and embedded tables.
- `apps/frontend/src/components/molecules/bets/legs/BetBatchLegsTable.tsx`:
  dense editing surface. Extract render-only sections when changing it.
- `apps/frontend/src/hooks/domain/bets/useBetBatchStrategyLogic.ts`: UI
  orchestration. Calculation formulas must remain in shared.
- `apps/frontend/src/components/molecules/usage-conditions/RolloverUsageForm.tsx`
  and `useRolloverProfitabilityCalculation.ts`: keep rollover calculation pure
  and avoid adding JSX-only domain rules.

## Quality Gate

Before committing changes that affect domain, UI foundation, backend services,
or shared schemas, run:

```bash
pnpm ts
pnpm lint
pnpm --recursive format:check
git diff --check
```

For calculation, lifecycle, tracking, or ledger changes, also run the relevant
shared/backend assertions. Runtime Chrome DevTools MCP evidence is required
when a user-facing flow or table/form layout changes.

## Deferred Direction

After the functional MVP is closed, the next architecture work should be:

- split shared bet schemas by stable schema families;
- split bet service orchestration by cohesive write/read/tracking boundaries;
- standardize any remaining legacy visual surfaces to the current operational
  primitives;
- keep branch history clean and use this baseline as the reusable template for
  future apps.
