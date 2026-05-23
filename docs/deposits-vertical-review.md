# Deposits Vertical Review

Date: 2026-05-23

## Scope

This pass reviews and cleans the deposit vertical as part of the MVP cleanup
strategy. It does not add new matched-betting calculation scenarios or change
public persistence contracts.

Covered areas:

- `/deposits` list and operational table baseline.
- `/deposits/new` standalone deposit creation.
- `/deposits/[id]` deposit detail/edit flow.
- Contextual deposit registration from deposit qualification conditions.
- Account-balance effects owned by the backend deposit transaction.
- Internal ownership checks for direct deposit read/update/delete operations.

## Decisions

- Deposit forms now use domain-scoped hooks under
  `apps/frontend/src/hooks/domain/deposits`.
- Account option loading is centralized in `useDepositAccountOptions`, so pages
  and modals pass account options into `DepositForm` instead of letting the form
  fetch data by itself.
- Page-based deposit forms use `PageContent reserveActionBar` plus the shared
  fixed `FormActionBar`.
- Modal-based deposit forms keep inline submit actions because the dialog footer
  already provides modal cancellation.
- Locked contextual deposit editing shows the lifecycle reason once in the
  operational summary; the form section lock badge points users back to that
  summary instead of repeating the full explanation.
- Deposit read/update/delete service methods now receive `userId` internally and
  resolve the target deposit by both `id` and `userId` before mutating.

## Kept As-Is

- The public tRPC input/output schemas for deposits remain unchanged.
- Deposit participation shape remains shared with the existing tracking model.
- Backend recalculation and balance updates remain inside the deposit service
  transaction instead of being moved into transformers or routers.
- `DepositService` remains a single cohesive service for now. It is moderately
  sized, but its subflows are still domain-coherent and already isolated through
  private helpers.

## Follow-Ups

- If more deposit-specific tracking UI grows, consider moving the remaining
  deposit molecules into `components/molecules/deposits` after the next vertical
  establishes the same pattern.
- Broader wording cleanup remains for non-deposit condition/usage forms that
  still use legacy `EUR`, `Sólo`, or unaccented Spanish copy.

## Validation

- `pnpm ts`: passed after rebuilding `@matbett/api` types with
  `pnpm --filter @matbett/api build`.
- Chrome DevTools MCP runtime pass:
  - `/deposits`: desktop and narrow viewports render without document-level
    horizontal overflow; mobile uses the adapted card layout.
  - `/deposits/new`: standalone QA deposit created through the UI with code
    `QA UI Review 2026-05-23 Deposit`.
  - `/deposits/[id]`: the QA deposit was edited through the UI to
    `QA UI Review 2026-05-23 Deposit Edited` and amount `8.91 €`.
  - `/bookmaker-accounts`: the target account showed `8.91 €` real balance
    after the create/edit flow.
  - Contextual locked deposit:
    `dev_fixture_reward_tracking_deposit` renders disabled fields and one
    primary lifecycle reason; the form lock badge points to the summary instead
    of duplicating the full reason.
  - Contextual creation: a minimal QA promotion/phase/reward/deposit-condition
    fixture was created for `QA UI Review 2026-05-23`. The condition action
    opened the deposit modal with the account preselected, amount/code entry
    stayed stable while typing, submit created the deposit, and the condition
    moved to `1/1 depósito`.
  - `/deposits`: the contextual deposit appeared with the promotion context
    `QA UI Review 2026-05-23 Contextual Promotion · F1 · Freebet ·
    Calificación`.
  - `/deposits/[id]`: the contextual deposit detail loaded and a no-op save
    returned `Depósito actualizado.`
  - `/bookmaker-accounts`: the contextual account reflected `12.34 €` real
    balance after the contextual create flow.
  - `/qualify-conditions`: after the contextual deposit exists, the row disables
    `Registrar depósito` with a single visible reason instead of letting the
    backend reject a duplicate registration.
  - The runtime pass exposed and fixed two defects: `DepositModal` now memoizes
    derived initial data so typing does not reset modal fields, and
    `DepositService` parses deposit-condition payloads with the nested deposit
    condition schema used by persisted condition data.
