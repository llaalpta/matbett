# Backlog

## Current Position

MatBett is past the first functional MVP for promotion-linked bet/deposit
tracking. Core registration flows, participation-based persistence, lifecycle
policy, and the first operational table system are in place.

The `/bets/new` operation form has completed its first UI consolidation pass:
scenario setup is compact, bet legs are the main editing surface, promotion
context is assigned per leg, and estimated calculation is shown only when it
adds decision value.

The `/rewards` pass has also been applied: the list is now a compact index with
conditional related-activity expansion only when the reward has tracked bets or
deposits, and `/rewards/[id]` is detail-first with a compact form for
definition, manual status, usage conditions, qualification conditions, and usage
tracking as separate operational sections.

The active project risk is now keeping the living documentation and UI
consistency aligned while reviewing the remaining operational views and detail
forms with real data.

The latest UI pass added the shared design context file, compact global
blocked-section feedback, mobile cards for the main operational tables, safer
mobile filter/footer layout, compact parent-context tables for condition detail,
and an explicit promotional context table for reward detail pages.
Promotion detail has also been compacted around an edit-first flow: single-phase
promotions keep the implicit phase hidden, while phase reward tables expose
qualification, usage, stake, balance, and yield.

The Bets/Deposits consistency pass is also applied: bet operation detail now
uses the same operational header/section/table structure as the rest of the app,
deposit detail is edit-first, deposit list/search uses the real deposit date,
and the old broken deposit edit link has been removed.

The accounts pass is applied as part of the final table consolidation:
`/bookmaker-accounts` is no longer a card grid; it is an operational balance and
activity table with search, type filtering, mobile cards, and compact create/edit
forms. Account creation still accepts starting balances; later balance movement
comes from deposits, bets, and promotion activity, with manual correction still
available in the account form.

The frontend layout architecture pass is applied: viewport height, page padding,
the broad workspace limit, and the primary vertical scroll area now live in
`RootLayout`; route/page content uses `PageContent`; main scroll resets on route
changes; legacy centered page wrappers and duplicated form-level action-bar
padding were removed; and fixed form action bars align to the same shell
geometry instead of centering independently.

Primary operational index routes now use the shared viewport-table pairing:
`PageContent fitViewport` plus `DataTable fitViewport`. On desktop, short
tables keep natural content height, while long tables cap to the available
viewport and let the table body own row scrolling so filters, sticky headers,
and pagination stay visible. Embedded/detail/subrow tables intentionally keep
normal document flow.

The table density pass now centralizes compact date/time/money/odds/percentage
cell widths through `compactTableCellClassName`. Primary lists and related
tracking/detail tables use tighter comparable numeric columns so descriptive
columns have more room.

The latest mobile polish pass is applied: the horizontal mobile navigation hides
decorative scrollbars, scrolls the active item into view, fixed form action bars
stack actions on narrow screens, and pages with fixed action bars reserve enough
bottom space so final fields and embedded tables are not covered.

The promotion read-model regression is closed: the development seed now
validates bounded timeframe and usage-condition JSON against shared schemas
before writing fixtures, list fetch errors use one stable error state instead of
surfacing raw tRPC/Zod JSON, and commits that affect promotion/reward/condition
read models require Chrome DevTools MCP smoke checks for `/promotions`,
`/rewards`, and `/qualify-conditions` before being considered complete.

The final Chrome DevTools MCP UI pass is acceptable for layout/table/form
behavior on the reviewed routes. Desktop index routes keep the intended
workspace width and viewport-bounded table behavior, short tables keep natural
height, mobile navigation keeps the active item visible without decorative
scrollbars, and fixed form action bars reserve enough bottom space on narrow
viewports. A small accessibility follow-up was fixed in `DataTable` pagination
labels and generic text inputs now opt out of browser autofill by default.

The final runtime mutation pass is also acceptable. QA data was created through
the UI for account, promotion, reward, condition, deposit, standalone bet
operation, and reward-context bet operation flows. The bet operation event date
is optional per shared schema, so the form no longer marks it as required and
batch detail renders the omitted value as `-`. Contextual reward usage no
longer writes `calculation.target` for `strategy.kind=NONE`; target
synchronization remains limited to hedge calculation scenarios.

The local dependency/runtime blocker has been repaired by rebuilding the
workspace with pnpm only, using a repository-local pnpm store. The corrupted
`iconv-lite@0.7.0` file no longer contains NUL bytes, backend Prisma generation
passes, and the previously failing account creation flow now returns tRPC JSON
success instead of an Express HTML error. Package-manager hardening is also in
place: root scripts declare `pnpm@9.15.9`, npm-based dependency installation is
blocked by a preinstall guard, backend scripts invoke pnpm directly, and the
Chrome DevTools MCP config uses a pinned repo dependency executed by pnpm,
replacing the old ephemeral package-runner call.

The MVP cleanup strategy is now documented in
`docs/mvp-cleanup-strategy.md`. Phase 1 technical baseline is closed: global
TypeScript, lint, recursive format check, and `git diff --check` pass through
pnpm. `packages/shared` and `packages/api` now expose `format` and
`format:check` scripts, `packages/shared` participates in the root `pnpm ts`
gate, and shared lifecycle/display helpers no longer rely on forbidden type
assertions.

The Bets vertical review is documented in `docs/bets-vertical-review.md`.
Phase 2 is closed as a moderate cleanup pass: bet create/edit now uses the
shared fixed `FormActionBar` with page-level bottom reserve, bet metric
rendering is centralized in a feature-scoped component, repeated operation
actions are centralized, and `BetService` create/update flows now delegate
duplicated persistence and tracking recalculation subflows to cohesive private
helpers. Public API, Prisma, shared schema contracts, and calculation scenario
coverage were intentionally left unchanged.

A follow-up responsive bug in the bet operation form is closed: compact field
primitives now constrain long select/date/input values inside their assigned
space, the editable bet table switches to its adapted row layout until the
workspace is wide enough for dense columns, and `/bets/batches` now orders
`Apuestas` before `Estados`. If the same overlap pattern appears outside Bets,
reuse the primitive-level shrink/truncation rules before adding local widths.

The frontend template foundation is documented in
`docs/frontend-template-foundation.md`. The reusable table-layout rollout is now
closed for the primary index routes: `PageContent fitViewport` is the full-width
index workspace, default detail pages keep a broad readable maximum, `DataTable`
reads reusable column sizing intent from `ColumnDef.meta.table`, and
`TableMetricValue` renders comparable numeric values without introducing
internal width conflicts. `/bets`, `/bets/batches`, `/deposits`,
`/bookmaker-accounts`, `/promotions`, `/rewards`, and `/qualify-conditions`
use the shared foundation.

The Deposits vertical review is documented in
`docs/deposits-vertical-review.md`. The standalone create/edit flow now uses the
shared fixed form action bar, deposit account option loading is centralized in a
domain hook, locked contextual deposit editing avoids duplicate blocking copy,
and direct deposit read/update/delete service methods validate user ownership
internally. Runtime QA with Chrome DevTools MCP passed for list, standalone
create/edit, contextual deposit creation from an eligible condition, contextual
deposit detail save, account balance reflection, narrow viewport behavior,
duplicate contextual registration blocking, and blocked contextual edit
messaging.

The Rewards and Qualification Conditions vertical review is documented in
`docs/rewards-qualify-conditions-vertical-review.md`. The reward and condition
indexes now use smaller reusable table modules for filters, actions, columns,
mobile rows, and tracking panels; contextual creation copy and navigation are
aligned with the entity hierarchy; reward read/update/delete ownership is
validated in the backend service; and shared service helpers now cover repeated
lifecycle, status-date, nullable-date, and timeframe-anchor primitives. Runtime
QA with Chrome DevTools MCP passed for list/detail, reward detail save,
condition detail save, contextual reward creation, contextual condition
creation, blocked action reasons, and narrow viewport behavior.

The Promotions, Accounts, and Start Page vertical review is documented in
`docs/promotions-accounts-start-vertical-review.md`. Promotion and account
indexes are now split into reusable feature modules, account create/edit forms
use the shared fixed action bar, promotion/account ownership checks live in
backend services, account deletion is blocked before persistence when related
records exist, operational backend errors map to user-appropriate tRPC codes,
and the start page now shows compact real operational data under the `Inicio`
navigation label. Runtime QA with Chrome DevTools MCP passed for start page,
promotion list/detail/create, account list/create/edit, narrow viewport layout,
and blocked account deletion messaging.

The global operational table column width audit is closed for the primary
column-sizing foundation. `DataTable` now distinguishes fixed compact columns
from growable identity/description columns, supports `datetime` and compact
`rate` presets, and sizes action columns through explicit `actionSlots`.
Primary indexes and the currently reviewed manual/embedded tables now avoid
unnecessary 1920x1080 horizontal scroll and keep long values constrained inside
their assigned cells. Chrome DevTools MCP runtime checks passed on the main
index routes, `/bets/new`, and promotion expanded rewards with no console
errors or failed fetches observed during the pass.

The secondary UI surfaces, typography, and navigation pass is closed. Embedded
tables now reuse `DataTable variant="embedded"` with `surface` and
`mobileBreakpoint` options, related reward activity shows both usage and
qualification contexts, reward-related deposits appear in the same activity
section, bet batch events/legs no longer use local table markup, and
`Inicio`/navigation use the agreed operational IA. Chrome DevTools MCP runtime
checks passed on `Inicio`, batch detail, promotion expansion, qualification
condition expansion, and reward detail with no console errors or failed fetches
observed during the pass.

The final MVP UI refinement pass is closed. The duplicated visual detail route
for bet batches has been removed from the app surface; internal links now open
the single `/bets/[id]` operation form and the legacy `/bets/batches/[id]`
route redirects for compatibility. Primary table empty states now distinguish
between no registered records and no results after filters, action cells use
shared icon buttons with tooltip-capable disabled states, compact label column
presets are available for short categorical values, and embedded/subrow tables
can opt into intrinsic width without losing the shared `DataTable` styling.
Promotion and reward copy now uses user-facing `registrado` language instead
of technical persistence wording, reward-less promotion sections avoid empty
tables, and the promotion end date is shown next to the open-ended checkbox
only when needed.

The reward related-activity closure pass is also applied. Reward list rows now
receive batched related tracking counts from the backend read model and render
the expandable-row control only when there is related bet or deposit activity to
show. Rows without secondary content no longer expose empty disclosure controls.

The ultrawide table-width pass is applied to primary index routes. `DataTable`
now supports a capped width mode with a shared expand/recommended-width toggle,
per-table local preference keys, and route-specific caps so wide monitors do
not stretch sparse operational columns unnecessarily while still allowing full
workspace expansion when useful. The width toggle lives in the persistent table
footer alongside compact count and pagination controls, keeping filter bars
focused on filtering.

The first matched-betting scenario recovery pass is applied on
`feature/bet-registration-scenarios`. `/bets` no longer fails when tRPC sends
empty filters as `null`; the shared bet list schemas normalize those values to
absent filters. Single matched betting calculations without adjustment now live
in `@matbett/shared` instead of the React form hook, covering the 5 previously
validated scenarios plus underlay/overlay `USE_FREEBET` and `GENERATE_FREEBET`.
The frontend hook now orchestrates RHF state and delegates formula work to the
shared engine. Shared assertions cover nullable list filters and the 9 single
matched-betting scenarios. Chrome DevTools MCP runtime checks passed for
`/bets` and `/bets/new`; `/bets/new` still reports a non-blocking label
accessibility issue to address in a later UI quality pass.

The calculated scenario catalog is now covered in `@matbett/shared`. The final
gap, the 6 `COMBINED_3` scenarios, now uses the shared engine for `HEDGE3`
stake/profit/risk/yield calculation, four-outcome summaries, and frontend
sync/rendering in the bet operation form. Shared assertions cover all 41
calculated scenario IDs and the combined-three stake, turnover, guaranteed
balance, and result-row expectations. Representative Chrome DevTools MCP
runtime QA passed for combined-three persistence: matched betting no-promo was
created and reopened as batch `cmqo4a90s0000t8ibn8noc3oo`; dutching no-promo
was created, reopened, edited on `HEDGE3`, saved, and reloaded as batch
`cmqo4dyej0000eoibyitf5hp5`. The backend preserved four legs, HEDGE3 metrics,
scenario IDs, events, and recalculated summary values.

The promotional-context runtime QA pass is closed for representative single
matched-betting scenarios. Chrome DevTools MCP validated a real
`GENERATE_FREEBET` flow from qualify condition
`jd1ot6kq04w5mjazk8d0bopk` into batch `cmqpxanju0000boibu7hpzqyq`, and a real
`USE_FREEBET` flow from reward `wah6uwfd4nmj8620tgyufnps` into batch
`cmqpxpkgi0001qgib9eyk4ipf`. The pass also closed lifecycle/runtime bugs found
with real data: reward usage outside its usage window is blocked in UI and
backend, exhausted freebet usage contexts are no longer offered or accepted, and
qualify-condition status-only closure no longer trips the locked-definition
guard. Direct navigation to an exhausted reward context now shows the
not-available message instead of opening a duplicate-use form.

The hardening pass before the next scenario block is closed. Recursive
formatting now passes after normalizing the shared calculation/lifecycle files
and the remaining frontend/backend style drift. `/bets/new` was rechecked with
Chrome DevTools MCP after the accessibility fixes: snapshot Lighthouse reports
100 accessibility, 100 best practices, 100 SEO, and 100 agentic browsing; the
runtime pass showed only normal Fast Refresh console logs and 200 responses for
the route, account list, and available promotion context fetches. Backend tests
now include an assert-based reward-usage lifecycle guard that covers valid
freebet usage, exhausted freebet usage, and expired usage-period rejection.

The follow-up hardening pass is also closed. Workspace/package clean scripts no
longer rely on Unix-only `rm -rf`; they now use a small Node cleanup script so
pnpm clean tasks work on Windows. `DataTable` now assigns stable column header
IDs, `scope="col"`, cell `headers`, accessible labels for icon-only operational
columns, and higher-contrast table header text. `/bets` production runtime was
rechecked with Chrome DevTools MCP and snapshot Lighthouse reports 100
accessibility, 100 best practices, 100 SEO, 100 agentic browsing, and 0 failed
audits.

The clean-build reproducibility follow-up is closed. Package clean scripts now
remove TypeScript incremental build info together with generated outputs, and
the root package build step builds `@matbett/shared` before `@matbett/api`.
Frontend bet scenario consumers now use shared scenario metadata helpers instead
of deriving behavior from scenario ID string prefixes/suffixes.

The scenario runtime evidence pass is closed for the remaining no-promo
families that had weaker manual evidence. Chrome DevTools MCP validated
`SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO` through configuration and
reopening at `/bets/cmqsbax6u0000kgiboakanx9w`; the persisted batch keeps 3
legs, `dutchingOptionsCount=3`, zero back-bet commissions, scenario ID, metrics,
and the three-outcome summary. `COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO`
was calculated with the shared engine, persisted as
`/bets/cmqsbdf9k0004kgibp5j55zxr`, and reopened in the UI with 2 events, 3
legs, scenario ID, metrics, and outcome rows intact. The pass also fixed the
frontend strategy normalization that could preserve a matched-betting `2%`
commission when switching an existing hedge row into dutching.

The bet registration persistence/tracking regression pass is closed. Backend
assertions now run through a shared test runner and include a real Prisma
fixture around `BetService.registerBetsBatch`, `updateBatch`, and `deleteBatch`.
The coverage verifies standalone batches, `QUALIFY_TRACKING`, `REWARD_USAGE`,
calculation target persistence, tracking recalculation after edit/delete, and
backend blocks for wrong account, closed qualification condition, unusable
reward status, exhausted freebet usage, expired usage window, and non-
contributing targets.

The contextual participation selector pass is applied. `getAvailablePromotionContexts`
now returns structured preview data for qualify conditions and reward usage
contexts, excluding casino spins from bet usage options. The bet-leg context
dialog now renders operational option cards with condition, reward, progress,
restriction, and target-relevant details instead of a sparse ID/type table.
Backend assertions also cover `BET_BONUS_ROLLOVER` and
`BET_BONUS_NO_ROLLOVER` usage registration, tracking snapshots, rollover
progress, total usage, and recalculation after delete.

The `ENHANCED_ODDS` reward-usage pass is applied. Shared bet schemas now enforce
that a leg using an enhanced-odds reward stores `enhancedOdds.originalOdds`,
while legs cannot carry enhanced-odds data without the corresponding
`REWARD_USAGE` participation. The bet context selector pre-fills cuota normal
and cuota mejorada from reward usage preview data, the leg editor shows a compact
secondary cuota-original row, and backend lifecycle assertions cover preview,
registration, usage tracking, single-use availability, persistence, and reset on
delete. Chrome DevTools MCP runtime QA created and reopened batch
`cmqwzfoio00002sibx4mucjpa`, confirming `Cuota=2.5`, `Cuota original=2`,
persisted participation, and `oddsUsed=1`.

The cashback bet-registration pass is applied. `LOSSES_CASHBACK` qualification
tracking now calculates cashback from tracked bet metrics for net loss, gross
loss, and stake-only methods, including max-limit clipping. `CASHBACK_FREEBET`
reward usage remains a `USE_FREEBET` calculation path once received, now with
single-use availability handling and backend lifecycle assertions for preview,
registration, usage tracking, duplicate-use blocking, and reset on delete.
Chrome DevTools MCP runtime QA loaded the contextual losses-cashback route,
registered batch `cmqxhoj8a0000f4ibo132r4bw`, then loaded the cashback-freebet
reward route and registered batch `cmqxhyleu0000y0ibk8c2qs3l`; the latter
reopened cleanly, updated `totalCashback=5`, and disappeared from available
reward-usage contexts because `allowMultipleBets=false`.

The functional closeout audit for cashback registration is also closed. Stale
frontend bet-type aliases were removed, the editable bet table now reuses the
shared numeric rounding helper, and backend tracking no longer infers
`LOSSES_CASHBACK` losses from signed profit alone; it derives effective
winnings/losses from bet status so UI-originated lost bets with positive
`profit` estimates still update cashback correctly. `CASHBACK_FREEBET` usage
tracking now stores `totalUsed` as part of its mutable tracking state, so a
single-use cashback reward is consumed after any tracking participation even
when the resulting `totalCashback` is `0`. Chrome DevTools MCP runtime QA
validated losses-cashback batch `cmqybjorj0000bwibgktceq4d` and cashback
single-use batch `cmqybzcl000004gibwm5fz3yp`; the latter reopened cleanly,
persisted `totalUsed=10`, and disappeared from available reward-usage contexts.

The calculated scenario persistence matrix is now documented in
`docs/bet-registration-scenario-qa-matrix.md` and covered by a backend
regression through the real `BetService` path. The new assertions exercise all
41 calculated scenario IDs, including create-only scenarios, create+update
adjustment scenarios, real `QUALIFY_TRACKING` participation targets, real
`REWARD_USAGE` participation targets, reopened batch shape, leg roles, metrics,
batch totals, and calculation target persistence. The pass also records one
resolved functional contract: `UNMATCHED` keeps persisted HEDGE1 stake as the
original lay stake, while the active/matched stake and original metric snapshots
are preserved in `adjustment` metadata. `PREPAYMENT` now follows the same
traceability rule: MAIN stores the early-payout snapshot and HEDGE2 stores the
new additional back bet.

## Next Milestone

Plan the next functional scenario block from
`docs/bet-registration-implementation-plan.md`. The representative no-promo
scenario families, combined-two/three persistence, promotional `USE_FREEBET` /
`GENERATE_FREEBET` runtime paths, bet registration persistence/tracking
regressions, contextual selector previews, bonus usage tracking,
`ENHANCED_ODDS` leg-level cuota mejorada flow, cashback/losses-cashback flows,
adjustment traceability for `UNMATCHED`/`PREPAYMENT`, and the full 41-scenario
backend persistence matrix are validated. The next functional family to plan
should come from the remaining scenario gaps rather than reworking closed
adjustment semantics unless a concrete regression appears.

## Active UI Follow-Ups

- User-facing terminology is aligned on `recompensa(s)` for the technical
  `Reward` entity; keep `Reward`/`rewards` only in code, schemas, and routes.
- User-facing terminology is aligned on `condición(es) de calificación` for the
  technical `QualifyCondition` entity; keep `QualifyCondition`, `QC`, `QT`, and
  `QUALIFY_TRACKING` only in code, schemas, payloads, routes, or historical
  technical docs.
- Rewards table/detail: accepted structural baseline for this pass. Reward
  detail now shows promotional context as a compact table before the form.
  Reward index expansion is conditional on related tracking counts; do not
  render disclosure controls for rows without related activity. Continue only
  with concrete real-data field/order issues or embedded table readability
  issues.
- Condiciones de calificación: structural detail pass is complete. Context is
  shown as a compact associated-rewards table above the form, and related
  bets/deposits remain after the form as tracking activity. Revisit only for
  concrete real-data wording, disabled-action, or expanded-row readability
  issues.
- Promotions table: validate economic columns and nested rewards with more real
  scenarios. Promotion detail structural pass is complete: single-phase
  promotions hide the implicit phase and phase reward tables include
  qualification, usage, stake, balance, and yield.
- Start page/navigation: structural pass is complete. `Inicio` now shows a
  compact real operational panel; continue only with concrete wording,
  navigation-order, or data-priority issues.
- Bets and Deposits: structural consistency pass is complete. Deposits use
  `date` as the operational date in list/detail and `createdAt` only as audit
  metadata if needed later. Continue only with concrete real-data column,
  wording, or responsive issues.
- Accounts: structural consistency pass is complete. The account table is a
  balance/activity summary, not a CRUD card grid. Continue only with concrete
  real-data issues in totals, activity counts, search/filter behavior, deletion
  safety, or mobile cards.
- Bet operation form: treat `/bets/new` as accepted baseline. `Beneficio`,
  `Riesgo`, and `yield` are estimated metrics; `Cálculo estimado` only shows
  possible outcomes for coverage scenarios.
- Bet operation form accessibility: the immediate Lighthouse issues found on
  `/bets/new` are closed. Keep checking this route when adding scenario-specific
  form variants, because it is the densest form surface in the app.
- Table primitives: keep `DataTable`, `ColumnDef.meta.table`,
  `TableMetricValue`, `StatusBadge`, `FilterBar`, empty/loading states, and
  action cells as the canonical UI foundation for operational indexes.
- Compact comparable table cells in `DataTable` should declare intent with
  `dataTableColumnMeta`. Keep `compactTableCellClassName` for manual or
  embedded tables that do not use column meta.
- Layout primitives: keep `PageContent` as the canonical route/page-content
  wrapper. Do not reintroduce `container mx-auto` or page-level padding inside
  routes; the shell owns workspace padding, left alignment, viewport height,
  and the primary vertical scroll area. Forms with `FormActionBar` should use
  page-level `PageContent reserveActionBar`, not local `pb-*` padding.
- Deposit forms: keep account option loading in the domain hook
  `useDepositAccountOptions`, pass options into `DepositForm`, and use fixed
  `FormActionBar` only for full-page deposit forms.
- Detail forms: Promotion now uses phase blocks with reward tables; Reward uses
  promotional context, standalone editing, and conditions/usage tables;
  conditions use associated-reward context plus tracking sections. Continue
  refining visual density and actions in Bets and Deposits, revisiting
  Promotion only for concrete real-data metric or readability issues.
- Chrome DevTools MCP runtime QA is closed for this UI consolidation pass.
  Reopen only for concrete regressions or new flows added after the matched-
  betting scenario work resumes.
- Global table column widths: phase 6 is closed for the primary reusable column
  sizing foundation. Continue only for concrete table-specific regressions found
  in future work.
- Secondary UI surfaces and navigation: phase 7 is closed. `DataTable
variant="embedded"`, `surface`, `mobileBreakpoint`, `TableMetricValue
layout="inline"`, `OperationalSection`, `OperationalList`, and shared
  typography roles are the current reusable foundation. Continue only for
  concrete table/card/navigation regressions found in future work.
- MVP UI refinement: closed. Keep `/bets/[id]` as the single operation
  view/edit surface, keep filtered empty states CTA-free, and use
  `TableActionButton`, `OperationalEmptyState`, `dataTableColumnMeta("label")`,
  and `DataTable widthMode="intrinsic"` before adding view-local table/action
  patterns.

## Active Functional Follow-Ups

- Calculation formulas now live in the shared engine for the full calculated
  scenario catalog. Do not reintroduce formulas in React components.
- Promotional-context runtime QA is closed for representative
  `USE_FREEBET` and `GENERATE_FREEBET` scenarios. The representative no-promo
  single dutching 3, combined-two, and combined-three persistence paths are
  validated.
- Bet registration persistence/tracking regression coverage is closed at the
  backend service layer for standalone, qualification tracking, reward usage,
  update, delete, and expected blocked-context paths.
- Promotional read-model regression coverage is closed at the backend service
  layer for promotion totals, reward related activity counts, qualify condition
  tracking stats, and related activity details.
- Lifecycle policy status-transition coverage is now split from calculation
  assertions and covers promotion, phase, reward, and qualify condition policies.
- Contextual participation selection now has enriched preview data and an
  operational card selector. Backend coverage confirms bonus rollover and
  no-rollover reward usage tracking. `ENHANCED_ODDS` now has backend and runtime
  evidence as a leg-level reward usage flow.
- `LOSSES_CASHBACK` and `CASHBACK_FREEBET` now have backend and runtime evidence
  for UI-originated simple registrations, including zero-cashback single-use
  consumption.
- Full calculated scenario persistence is covered at the backend service layer
  for all 41 scenario IDs; see `docs/bet-registration-scenario-qa-matrix.md`.
- `UNMATCHED` stake traceability is resolved: HEDGE1 keeps the original lay
  stake, and adjustment metadata stores active/matched stake plus original
  metric snapshots.
- `PREPAYMENT` traceability is resolved: MAIN stores the original early-payout
  snapshot, HEDGE2 represents the new back bet, and backend persistence reopens
  the adjustment metadata through the real service path.
- Keep lifecycle status changes manual; tracking recalculation updates metrics
  and balances, not lifecycle statuses.
- Keep `UsageTracking` as metrics/progress only, with lifecycle owned by
  `Reward`.
- Manual SQL constraints from bet registration plan N6 are closed for the MVP.
  CHECK constraints, partial unique indexes, and the `rewardIds` GIN index are
  applied through focused manual SQL migrations with backend failure-mode tests;
  see `backend-data-integrity-audit.md`.
- Calculation legacy audit is closed for active bet registration paths: formula
  work stays in the shared engine, and removed stale frontend-only aliases
  should not be reintroduced.

## Deferred Tests

Tests are intentionally lightweight but no longer fully deferred. Shared
assertions cover the calculation catalog and lifecycle policies. Backend
assertions now cover the reward-usage lifecycle guard, bet registration
persistence/tracking regressions, contextual selector previews, bonus reward
usage tracking, and promotional read-model aggregation. When extending coverage,
prioritize:

- Runtime UI evidence for cashback freebet and losses-cashback if future UI
  changes touch those flows; backend lifecycle coverage is in place.
- New database-integrity tests only when adding new participation shapes, array
  lookup patterns, or direct database write paths.

## Documentation Rule

If a historical plan contains an unchecked item that appears relevant, first
verify it against the current code. If it is still real work, move it into this
backlog before implementing it.
