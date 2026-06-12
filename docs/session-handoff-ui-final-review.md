# Session Handoff - UI Consolidation Final Review

## Context

This handoff summarizes the current MatBett UI consolidation thread so a new
session can continue without relying on the previous conversation.

MatBett is past the functional MVP for promotion-linked bets, deposits,
qualify conditions, rewards, and promotions. The active work is not feature
expansion. The active work is final UI/UX consolidation and runtime review:
tables, layouts, forms, feedback, responsive behavior, real-data rendering,
fetches, and mutations.

Primary source documents, in recommended reading order for a new session:

- `AGENTS.md`
- `docs/frontend-visual-direction.md`
- `UI_RULES.md`
- `docs/backlog.md`
- `docs/ui-consolidation-plan.md`
- `docs/bet-registration-implementation-plan.md`
- `docs/codex-mcp.md`

Document roles:

- `AGENTS.md`: repository rules and architecture conventions.
- `docs/frontend-visual-direction.md`: visual tone and operational UI intent.
- `UI_RULES.md`: canonical reusable frontend UI rules.
- `docs/backlog.md`: current queue and what to do next.
- `docs/ui-consolidation-plan.md`: completed UI consolidation phases and
  remaining UI pass.
- `docs/bet-registration-implementation-plan.md`: functional source of truth
  for bet registration and matched-betting scenarios.
- `docs/codex-mcp.md`: expected MCP setup, especially Chrome DevTools.

## Current Development Thread

The current thread is **frontend UI consolidation final review**.

We are not currently working on the matched-betting calculation scenarios.
Those remain deferred until the UI table/detail system is stable.

The current objective is:

1. Ensure all main operational views render consistently.
2. Verify list/detail routes with real data.
3. Confirm fetches, tables, action bars, responsive behavior, and mutations.
4. Fix only concrete issues found during review.
5. Keep documentation synchronized after each accepted pass.

## Main Product Thread Before The UI Detour

Before the UI consolidation detour, the main functional thread was the
**bet-registration / matched-betting scenario implementation** tracked in:

- `docs/bet-registration-implementation-plan.md`
- `docs/backlog.md`

The functional architecture already established:

- bets are persisted as operation batches with legs
- `legRole` is mathematical/strategic, not promotional
- promotional tracking lives per leg in `participations[]`
- statuses are manual
- tracking recalculation updates metrics and balances, not lifecycle statuses
- contextual reward/qualify-condition tracking is handled through bet/deposit
  registrations

The UI detour happened because the product was functionally usable enough for
the MVP, but the views/forms/tables were inconsistent and hard to review with
real data.

After the final UI review is accepted, return to the functional thread:

1. Revisit remaining matched-betting calculation scenarios.
2. Validate whether any formulas still depend on legacy naming or field shapes.
3. Continue scenario coverage from `docs/bet-registration-implementation-plan.md`.
4. Only then resume deferred tests if requested.

Do not treat the UI consolidation plan as the product's long-term main roadmap;
it is the current stabilization pass before returning to bet-registration
scenario work.

## Recent Completed Work

### Layout Architecture

The app shell owns viewport height, page padding, broad max width, and primary
scrolling.

Important primitives:

- `apps/frontend/src/app/layout.tsx`
- `apps/frontend/src/components/ui/app-main-scroll-area.tsx`
- `apps/frontend/src/components/ui/page-content.tsx`
- `apps/frontend/src/components/molecules/FormActionBar.tsx`

Rules:

- Do not reintroduce `container mx-auto` in page routes.
- Use `PageContent` for route-level content.
- Use `PageContent variant="form"` only for focused form pages.
- Use `PageContent reserveActionBar` on pages with fixed bottom actions.
- The document body is locked to viewport height; `main` scrolls.

### Viewport-Bounded Tables

Primary operational tables use:

- `PageContent fitViewport`
- `DataTable fitViewport`

The intended semantics are:

- Short tables keep natural content height.
- Long tables are capped by the available viewport.
- Rows scroll inside the table frame.
- Pagination stays visible.
- Embedded/detail/subrow tables keep normal flow height.

Important file:

- `apps/frontend/src/components/ui/data-table.tsx`

### Compact Table Columns

Comparable compact columns should use:

- `apps/frontend/src/components/ui/table-cell-layout.ts`
- `compactTableCellClassName`

Applies to:

- `Fecha`
- `Hora`
- `Stake`
- `Cuota`
- `Balance`
- `Valor`
- `Importe`
- `Yield`

### Navigation And Mobile Action Bar

Last implemented micro-pass:

- Mobile navigation hides decorative scrollbars.
- Mobile navigation scrolls active item into view.
- Fixed form action bar stacks navigation and submit actions on mobile.
- Extra bottom reserve was added for mobile pages with action bars.

Important files:

- `apps/frontend/src/components/ui/app-navigation.tsx`
- `apps/frontend/src/components/molecules/FormActionBar.tsx`
- `apps/frontend/src/components/ui/page-content.tsx`
- `UI_RULES.md`
- `docs/ui-consolidation-plan.md`
- `docs/backlog.md`

Note: `UI_RULES.md`, `docs/ui-consolidation-plan.md`, and `docs/backlog.md`
were updated for these rules.

## Main Routes To Review

Review with desktop and narrow/mobile viewport.

Index/table routes:

- `/bets`
- `/bets/batches`
- `/promotions`
- `/rewards`
- `/qualify-conditions`
- `/deposits`
- `/bookmaker-accounts`

Detail/form routes:

- `/bets/new`
- `/bets/batches/[id]`
- `/promotions/[id]`
- `/promotions/new`
- `/rewards/[id]`
- `/rewards/new/from-phase/[phaseId]`
- `/qualify-conditions/[id]`
- `/qualify-conditions/new/from-reward/[rewardId]`
- `/deposits/[id]`
- `/deposits/new`
- `/bookmaker-accounts/new`
- `/bookmaker-accounts/[id]/edit`

Known fixture IDs used during prior review:

- Reward detail: `/rewards/xhlb0o96s46026cts8ah7v8c`
- Qualify condition detail: `/qualify-conditions/umpltjidy1ddlrikn76prv3m`

These IDs may or may not exist after DB changes.

## What To Verify

### UI

- Page content remains left-aligned.
- Operational tables use full workspace width.
- Short tables do not stretch to viewport bottom.
- Long tables keep pagination visible and rows scroll internally.
- Mobile navigation active item is visible.
- Mobile pages do not show decorative horizontal nav scrollbar.
- Fixed action bars do not cover final content.
- Fixed action bars do not clip buttons on mobile.
- Detail forms use compact sections.
- Alerts/badges are not duplicated.
- Disabled/locked sections explain the reason once, not repeatedly.
- User-facing Spanish uses:
  - `recompensa`
  - `condición de calificación`
  - `apuesta`
  - `depósito`
  - `cuenta`

### Data And Fetches

Verify visible data aligns with backend read models:

- Promotions: rewards, bets/deposits count, stake, balance, yield.
- Rewards: promotion/phase context, qualification deadline/progress, usage
  deadline/progress, balance.
- Qualify conditions: associated reward context and related tracking activity.
- Bets: flat legs list, promotional context, status, stake, odds, balance.
- Batches: operation-level grouping and detail.
- Deposits: operational `date`, not `createdAt`, as the primary date.
- Accounts: balances and activity counts.

### Mutations

Preferred QA strategy:

- Create temporary records with prefix `QA UI Review YYYY-MM-DD`.
- Use the development DB; current data is not considered valuable.
- Clean up when safe.
- If dependencies block deletion, leave records clearly named and document why.

Mutations to test:

- Create/edit bookmaker account.
- Create/edit promotion.
- Create reward from phase.
- Create qualify condition from reward.
- Create/edit deposit.
- Register bet operation without promotional context.
- Register bet operation with qualify condition/reward context if available.
- Save changes from reward detail.
- Save changes from qualify condition detail.
- Try one blocked status/action path and verify the disabled reason.

## Chrome DevTools MCP Status

The repository documents a Chrome DevTools MCP in:

- `docs/codex-mcp.md`

Expected config:

```toml
[mcp_servers.chrome-devtools]
command = "pnpm"
args = ["--dir", "A:\\Proyectos\\matbett\\matbett", "run", "mcp:chrome-devtools"]
startup_timeout_ms = 20000
```

The user later confirmed that `/mcp` reports the expected browser tools for
`chrome-devtools`, including:

- `new_page`
- `navigate_page`
- `take_screenshot`
- `evaluate_script`
- `list_console_messages`
- `list_network_requests`
- `get_network_request`
- `click`
- `fill`
- `press_key`
- `wait_for`

If these tools are visible to the new session, use them for the final runtime
review.

In the session where this handoff was written, the assistant could not invoke
those tools directly despite the user's `/mcp` output showing them. If that
happens again, refresh/restart the Codex session so the MCP tools are exposed to
the agent. Do not confuse Chrome headless screenshots from PowerShell with a
real DevTools MCP runtime review.

## Last Validation

Recent validation passed:

- `pnpm --filter frontend ts`
- `pnpm --filter frontend lint`
- `git diff --check`

`git diff --check` only showed existing CRLF warnings.

The automatic `impeccable` CLI detector could not be run because the command was
not installed:

```text
Command "impeccable" not found
```

## Dirty Worktree

The worktree is very dirty. Many files are modified from the ongoing UI/backend
refactor, and several new files are untracked.

Do not reset or revert anything unless explicitly requested.

Notable untracked/current additions:

- `.impeccable.md`
- `apps/frontend/src/components/atoms/BooleanSelectField.tsx`
- `apps/frontend/src/components/atoms/StatusSelectField.tsx`
- `apps/frontend/src/components/feedback/EntityLifecycleSummary.tsx`
- `apps/frontend/src/components/molecules/qualifyConditions/QualifyConditionOperationalTable.tsx`
- `apps/frontend/src/components/molecules/rewards/RewardPromotionContextTable.tsx`
- `apps/frontend/src/components/ui/app-main-scroll-area.tsx`
- `apps/frontend/src/components/ui/form-field-grid.tsx`
- `apps/frontend/src/components/ui/form-section-card.tsx`
- `apps/frontend/src/components/ui/page-content.tsx`
- `apps/frontend/src/components/ui/table-cell-layout.ts`

## Next Recommended Step

1. Start the DevTools MCP runtime review with the real `chrome-devtools` tools.
2. Validate routes listed above in this order:
   - tables first
   - detail forms second
   - mutations last
3. Fix only concrete issues found during this review.
4. Re-run:
   - `pnpm --filter frontend ts`
   - `pnpm --filter frontend lint`
   - `git diff --check`
5. Document remaining findings in `docs/backlog.md`.

## Do Not Do Yet

- Do not start new grouped reporting views.
- Do not resume deferred tests unless explicitly requested.
- Do not continue remaining calculation scenarios until the final UI review is
  accepted.
- Do not rename domain concepts or routes.
- Do not introduce new business rules during UI review.

## After This UI Review

When the final UI/runtime review is accepted:

1. Mark the UI consolidation pass as closed in `docs/backlog.md`.
2. Return to `docs/bet-registration-implementation-plan.md`.
3. Continue remaining matched-betting scenario work and formula validation.
4. Reassess whether tests should be resumed for lifecycle policies,
   contextual tracking recalculation, and table read models.
