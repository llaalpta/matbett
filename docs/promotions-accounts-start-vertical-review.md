# Promotions, Accounts, And Start Page Vertical Review

Date: 2026-05-24

## Scope

Closed phase 5 of `docs/mvp-cleanup-strategy.md` for:

- `/promotions`
- `/promotions/new`
- `/promotions/[id]`
- `/bookmaker-accounts`
- `/bookmaker-accounts/new`
- `/bookmaker-accounts/[id]/edit`
- `/`
- primary navigation label/copy

No matched-betting calculation scenarios were added.

## Implemented

- Promotion list was split into feature-scoped table modules for filters,
  actions, columns, mobile rows, expanded reward panels, display helpers, and
  list types.
- Bookmaker account list was moved out of the route page and split into
  feature-scoped modules for filters, actions, columns, mobile rows, and page
  content.
- Account create/edit pages now use `PageContent variant="form"` with
  `reserveActionBar`; `BookmakerAccountForm` uses the shared fixed
  `FormActionBar`.
- Backend promotion and account read/update/delete flows now validate user
  ownership in the service layer.
- Account deletion safety now checks related promotions, bets, and deposits in
  the service transaction before deleting.
- Operational backend errors are mapped to tRPC error codes so user-blocked
  actions return `BAD_REQUEST` instead of `INTERNAL_SERVER_ERROR`.
- Start page was replaced with a compact operational panel using existing real
  hooks for bet totals, active promotions, pending qualification conditions,
  and accounts.
- Navigation copy changed from `Dashboard` to `Inicio`.
- `bet.getDashboardTotals` now returns zero-count entries for every status, so
  sparse status data does not fail shared-schema parsing.

## Runtime QA

Chrome DevTools MCP was used against the running app.

Validated:

- `/` loads real operational data without console or fetch errors after the
  dashboard totals fix.
- `/promotions` desktop and narrow viewport keep document overflow under
  control; 1920px desktop has no default horizontal table scroll.
- Existing promotion detail save succeeds.
- Promotion creation through `/promotions/new` succeeds and opens the detail
  route.
- `/bookmaker-accounts` desktop and narrow viewport keep the page aligned left
  and mobile cards visible without document overflow.
- Account creation and account editing succeed through the UI.
- Account create/edit fixed action bars are visible on narrow viewport and do
  not cover the final form actions.
- Deleting an account with related records is blocked with one clear visible
  reason and returns HTTP 400.

QA data created:

- `QA UI Review 2026-05-24 Account Edited`
- `QA UI Review 2026-05-24 Promotion`

## Remaining Follow-Up

The next phase should be a global table-column width audit across all
operational tables. The table foundation is reusable and in place, but each
table still needs a final data-informed pass to tune `ColumnDef.meta.table`
minimums/flex so 1920x1080 desktop uses available width well while narrow
layouts still truncate or switch to mobile rows cleanly.

