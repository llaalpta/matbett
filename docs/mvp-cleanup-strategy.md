# MVP Cleanup Strategy

## Objective

Close a polished private MVP from the current product before adding more matched
betting scenarios or resetting repository history.

The goal is not to redesign the product from scratch. The goal is to turn the
current functional MVP into a stable, readable, maintainable baseline:

- consistent operational UI
- clear product terminology
- reusable frontend patterns
- explicit domain boundaries
- globally green quality checks
- runtime-tested core flows

Do not add new matched-betting calculation scenarios during this cleanup. Resume
scenario work from `docs/bet-registration-implementation-plan.md` only after the
MVP baseline is closed.

Do not rewrite remote history, force-push, or reset the remote branch until the
cleanup checklist is green and the user explicitly confirms that operation.

## Product Model

MatBett has two different kinds of concepts: promotional structure and
operational activity.

Promotional structure:

- A `promoción` contains one or more `fases`.
- A `fase` contains one or more `recompensas`.
- A `recompensa` can have `condiciones de calificación`.
- Lifecycle belongs to these structure entities and is changed manually by the
  user.

Operational activity:

- An `apuesta` can be registered without promotional context.
- An `apuesta` can participate in fulfilling a `condición de calificación`.
- An `apuesta` can participate in the use of a `recompensa`.
- A `depósito` can be registered without promotional context.
- A `depósito` can participate in fulfilling a deposit-based `condición de
calificación`.

Tracking recalculates metrics and balances. Tracking must not silently change
lifecycle statuses.

This means views are not equivalent CRUD screens. Promotions, phases, rewards,
and qualification conditions are structure and lifecycle. Bets and deposits are
operations that may optionally carry promotional context.

## Architecture Rules

Keep the existing architecture, but tighten responsibilities.

Frontend:

- Route pages compose data hooks, page wrappers, and feature components.
- Form shells create React Hook Form instances and providers.
- Form content wires sections and domain hooks.
- Components render UI and should avoid domain decisions.
- Domain hooks coordinate form state, watches, synchronization, and local
  workflow behavior.
- Pure calculations, normalization, labels, and derivations should live outside
  JSX and outside hooks when they are reusable or large.
- Shared UI primitives such as `PageContent`, `DataTable`, `StatusBadge`,
  `FilterBar`, `FormSectionCard`, `FormFieldGrid`, `FormActionBar`, and
  `compactTableCellClassName` remain canonical.

Backend:

- Keep `router -> service -> repository/transformer`.
- Services own business decisions, ownership checks, identifier consistency,
  and transaction scopes.
- Repositories own persistence access patterns.
- Transformers map DTO/Prisma shapes and must not own business decisions.
- Shared schemas/domain remain the contract boundary for validation and
  lifecycle rules.

Extraction rules:

- Review components above roughly 300 lines.
- Components above roughly 500 lines need either a clear justification or
  extraction.
- Hooks should not mix pure calculation, React Hook Form write-backs, UI labels,
  and async side effects in one large unit.
- Services or transformers above roughly 800 lines should be reviewed for
  cohesive private subflows.
- Extract when it reduces real complexity, improves reuse, or clarifies
  ownership. Do not create thin wrappers that only forward props.

## Vertical Review Process

Each vertical is reviewed with the same sequence.

1. Inventory

   Identify the involved routes, feature components, domain hooks, API hooks,
   backend services, repositories, transformers, shared schemas, and docs.

2. Classify

   Use these labels:
   - `Keep`: correct, readable, and well placed.
   - `Extract`: reusable or currently making the file hard to read.
   - `Move`: correct behavior but wrong architectural layer.
   - `Rewrite small`: behavior is valid but structure is fragile.
   - `Defer`: known debt acceptable for the private MVP.

3. Review UI behavior

   Check list/table, detail, form, contextual actions, disabled states, empty
   states, mobile behavior, dark theme behavior, and runtime network/console
   health.

4. Review domain flow

   Check how standalone operations, promotional context, lifecycle locks,
   status changes, tracking recalculation, and payload validation move through
   frontend, shared schemas, backend services, and persistence.

5. Standardize reusable patterns

   Extract only patterns that are immediately reused by the current vertical or
   the next one.

6. Close the vertical

   Run the agreed checks and update documentation with remaining real follow-up
   items only.

## Work Order

### 1. Technical Baseline

Close the global quality gate before deeper UI or architecture work.

Required checks:

- `pnpm ts`
- `pnpm lint`
- `pnpm --recursive format:check`
- `git diff --check`

Known current blockers include shared package lint failures from restricted type
assertions and formatting failures across backend/frontend files.

Do not change business behavior in this phase unless a quality failure exposes a
real bug that must be fixed.

### 2. Bets

Use bets as the first vertical slice because it crosses the most architecture:
standalone operations, promotional context, calculations, forms, tables, shared
schemas, and backend transactions.

Review:

- `/bets`
- `/bets/batches`
- `/bets/new`
- contextual bet entry from qualification conditions
- contextual bet entry from rewards
- bet batch detail/edit

Expected cleanup themes:

- Extract reusable operational list structure from large list page components.
- Separate mobile rows, action cells, filters, and display helpers where they
  make files hard to read.
- Split bet calculation concerns from React Hook Form synchronization.
- Keep promotional participation orthogonal to mathematical `legRole`.
- Keep backend rules in `bet.service`, but split large private subflows where
  readability suffers.
- Avoid changing public API or persistence shape unless strictly required.

Patterns produced here should feed later verticals.

### 3. Deposits

Review deposits after bets because deposits share the standalone/contextual
operation model with less calculation complexity.

Review:

- standalone deposit creation/editing
- deposit participation in qualification tracking
- locked contextual editing
- account balance effects
- deposit list/detail presentation

Reuse the operational list, contextual action, disabled-state, and detail-section
patterns established in bets.

### 4. Rewards And Qualification Conditions

Review rewards and qualification conditions as lifecycle/structure entities.

Rewards are the center of value: qualify, claim, receive, use, and track metrics.
Qualification conditions are part of rewards, even when they have their own
operational index.

Review:

- reward list/detail/form
- reward usage sections
- qualification condition list/detail/form
- associated reward context
- related bet/deposit tracking tables
- blocked action explanations

Reuse patterns from bets/deposits for related activity tables and contextual
entry actions.

### 5. Promotions, Phases, Accounts, And Start Page

Review the remaining structure and support surfaces after the core context
patterns are stable.

Promotions and phases:

- Keep phase structure visible when it matters.
- Keep single-phase promotions visually simple.
- Review reward tables inside phase sections.
- Split large promotion transformers/services if needed.

Accounts:

- Treat accounts as operational balance/activity summaries.
- Keep manual corrections explicit.
- Review account activity counts, totals, search/filter behavior, and deletion
  safety.

Start page/navigation:

- Replace placeholder dashboard content with operationally useful content or
  reduce its prominence.
- Remove duplicate actions that lead to the same place without adding context.
- Keep navigation grouped and predictable.

### 6. Global Table Column Width Audit

Run this after the original vertical cleanup phases are closed.

Review every operational table with real data:

- `/bets`
- `/bets/batches`
- `/promotions`
- `/rewards`
- `/qualify-conditions`
- `/deposits`
- `/bookmaker-accounts`
- embedded/detail tracking tables that still show visible width problems

Expected cleanup themes:

- Tune `ColumnDef.meta.table` width, min-width, max-width, align, and truncate
  intent table by table.
- Keep the sizing behavior reusable in `DataTable`; table views should only
  configure their column intent.
- Prefer no default horizontal scroll at 1920x1080 where the table can
  reasonably fit without hiding critical information.
- Preserve internal row scrolling for long viewport-bounded index tables.
- Preserve mobile row/card adaptations for narrow viewports.
- Use ellipsis/truncation inside cells when content exceeds the assigned column
  space.
- Do not change domain behavior or matched-betting formulas in this phase.

### 7. Secondary Surfaces, Typography, And Navigation

Run this after the column-width audit and before returning to matched-betting
scenario work.

Review:

- expanded-row renderers inside operational tables
- detail-page related activity tables
- bet batch event and leg tables
- start page operational lists/cards
- sidebar and mobile navigation IA
- table/card typography and numeric emphasis

Expected cleanup themes:

- Use `DataTable variant="embedded"` for nested/secondary tables instead of
  local table markup.
- Use `DataTable surface` and `mobileBreakpoint` to avoid double borders and
  table-specific horizontal-scroll wrappers.
- Keep dashboard/list rows on a `minmax(0, 1fr) + max-content` layout so
  trailing status/metrics do not consume text width.
- Normalize reusable text roles through the shared typography foundation.
- Keep navigation grouped around `Inicio`, `Operativa`, and
  `Ciclo promocional`.
- Do not change domain behavior or matched-betting formulas in this phase.

## Visual System Rules

The product should feel like a finance/ops tool:

- compact
- trustworthy
- left-aligned
- table-first for operational datasets
- restrained in color
- clear about statuses and blocked actions

During vertical work:

- Prefer semantic tokens over ad hoc color classes.
- Avoid one-off `sky`, `emerald`, `amber`, `slate`, hex, or arbitrary color use
  when the color represents reusable status or surface meaning.
- Standardize heading sizes, label styles, table density, button hierarchy, and
  badge semantics.
- Keep dark theme usable, not just token-defined.
- Do not reintroduce `container mx-auto`, page-level padding wrappers, centered
  operational pages, or decorative dashboard/marketing layouts.

## Terminology Rules

User-facing Spanish UI should use:

- `promoción`
- `fase`
- `recompensa`
- `condición de calificación`
- `apuesta`
- `depósito`
- `cuenta`

Avoid visible technical terms unless unavoidable:

- `Reward`
- `QualifyCondition`
- `QC`
- `QT`
- `reward`
- `bookmaker`
- `tracking`
- `batch`
- `leg`
- `scenario`

Technical names remain acceptable in code, schemas, routes, payloads, and
developer-facing docs.

## Closure Criteria

The private MVP cleanup is closed only when:

- global TypeScript passes
- global lint passes
- global format check passes
- `git diff --check` passes
- core runtime flows pass through Chrome DevTools MCP
- major verticals follow the same UI and architecture patterns
- docs identify only real remaining functional follow-ups
- no history reset or remote overwrite is pending without explicit user approval

After this point, return to `docs/bet-registration-implementation-plan.md` for
remaining matched-betting scenario work.
