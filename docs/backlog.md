# Backlog

## Current Position

MatBett is past the first functional MVP for promotion-linked bet/deposit
tracking. Core registration flows, participation-based persistence, lifecycle
policy, and the first operational table system are in place.

The `/bets/new` operation form has completed its first UI consolidation pass:
scenario setup is compact, bet legs are the main editing surface, promotion
context is assigned per leg, and estimated calculation is shown only when it
adds decision value.

The `/rewards` pass has also been applied: the list is now a compact index
without related-activity expansion, and `/rewards/[id]` is detail-first with a
compact persisted form for definition, manual status, usage conditions,
qualification conditions, and usage tracking as separate operational sections.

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

## Next Milestone

Return to `docs/bet-registration-implementation-plan.md` and continue the
remaining matched-betting scenario work.

Recommended order:

1. Revisit remaining bet calculation scenarios after the table/detail system is
   stable.
2. Add tests after the UI and scenario behavior have settled.

## Active UI Follow-Ups

- User-facing terminology is aligned on `recompensa(s)` for the technical
  `Reward` entity; keep `Reward`/`rewards` only in code, schemas, and routes.
- User-facing terminology is aligned on `condición(es) de calificación` for the
  technical `QualifyCondition` entity; keep `QualifyCondition`, `QC`, `QT`, and
  `QUALIFY_TRACKING` only in code, schemas, payloads, routes, or historical
  technical docs.
- Rewards table/detail: accepted structural baseline for this pass. Reward
  detail now shows promotional context as a compact table before the form.
  Continue only with concrete real-data field/order issues or embedded table
  readability issues.
- Condiciones de calificación: structural detail pass is complete. Context is
  shown as a compact associated-rewards table above the form, and related
  bets/deposits remain after the form as tracking activity. Revisit only for
  concrete real-data wording, disabled-action, or expanded-row readability
  issues.
- Promotions table: validate economic columns and nested rewards with more real
  scenarios. Promotion detail structural pass is complete: single-phase
  promotions hide the implicit phase and phase reward tables include
  qualification, usage, stake, balance, and yield.
- Bets and Deposits: structural consistency pass is complete. Deposits use
  `date` as the operational date in list/detail and `createdAt` only as audit
  metadata if needed later. Continue only with concrete real-data column,
  wording, or responsive issues.
- Accounts: structural consistency pass is complete. The account table is a
  balance/activity summary, not a CRUD card grid. Continue only with concrete
  real-data issues in totals, activity counts, search/filter behavior, deletion
  safety, or mobile cards.
- Bet operation form: treat `/bets/new` as accepted baseline. `Profit`, `risk`,
  and `yield` are estimated metrics; `Cálculo estimado` only shows possible
  outcomes for coverage scenarios.
- Table primitives: keep `DataTable`, `StatusBadge`, `FilterBar`, empty/loading
  states, and action cells as the canonical UI foundation.
- Compact comparable table cells should use `compactTableCellClassName` instead
  of local one-off `min-w-*` widths.
- Layout primitives: keep `PageContent` as the canonical route/page-content
  wrapper. Do not reintroduce `container mx-auto` or page-level padding inside
  routes; the shell owns workspace padding, left alignment, viewport height,
  and the primary vertical scroll area. Forms with `FormActionBar` should use
  page-level `PageContent reserveActionBar`, not local `pb-*` padding.
- Detail forms: Promotion now uses phase blocks with reward tables; Reward uses
  promotional context, standalone editing, and conditions/usage tables;
  conditions use associated-reward context plus tracking sections. Continue
  refining visual density and actions in Bets and Deposits, revisiting
  Promotion only for concrete real-data metric or readability issues.
- Chrome DevTools MCP runtime QA is closed for this UI consolidation pass.
  Reopen only for concrete regressions or new flows added after the matched-
  betting scenario work resumes.

## Active Functional Follow-Ups

- Continue remaining matched-betting calculation scenarios only after the current
  table/content pass is accepted.
- Keep lifecycle status changes manual; tracking recalculation updates metrics
  and balances, not lifecycle statuses.
- Keep `UsageTracking` as metrics/progress only, with lifecycle owned by
  `Reward`.
- Validate whether any remaining calculation formulas still depend on legacy
  naming or field-shape assumptions.

## Deferred Tests

Tests are intentionally deferred for now. When resumed, prioritize:

- Lifecycle policy status-transition tests.
- Bet registration batch integration tests.
- Contextual tracking recalculation tests.
- Table read-model regression tests for promotion/reward/condition aggregation.

## Documentation Rule

If a historical plan contains an unchecked item that appears relevant, first
verify it against the current code. If it is still real work, move it into this
backlog before implementing it.
