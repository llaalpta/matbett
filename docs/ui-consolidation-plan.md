# UI Consolidation Plan

## Scope

This document tracks the current state of the MatBett operational UI
consolidation.

Related documents:

- `docs/frontend-visual-direction.md`: visual and interaction tone.
- `UI_RULES.md`: canonical UI rules and display patterns.
- `docs/backlog.md`: current next work queue.

## Current State

The foundational consolidation work has been implemented:

- grouped app navigation with promotions, recompensas, and condiciones de calificación as
  independent sections under the same operational area
- reusable page header, table, filter, status, empty, loading, and detail
  primitives
- `/bets` migrated to a flat operational bets table
- `/bets/batches` preserved as the aggregate batch view
- `/bets/new` consolidated as the canonical bet operation form: setup,
  operation bets, contextual promotion assignment, and compact estimated
  calculation output
- `/qualify-conditions` migrated to a table with contextual tracking actions
  and expandable related activity
- `/rewards` migrated to a compact operational table with qualification and
  usage columns; related bets/deposits can be reviewed in reward detail and in
  conditional expanded rows only when tracked activity exists
- `/promotions` migrated to an economic/operational table with expandable
  rewards
- `/deposits` migrated to the shared table pattern
- contextual creation has started for the detail refactor:
  `/rewards/new/from-phase/[phaseId]` creates rewards inside an existing phase,
  and `/qualify-conditions/new/from-reward/[rewardId]` creates conditions inside an
  existing reward
- promotion detail no longer owns nested reward/condition editing; phases render as
  visible blocks in multi-phase mode, while single-phase promotions keep the
  primary phase invisible and expose rewards directly through the promotion
  rewards table
- reward detail is consolidated as an edit-oriented surface: compact
  promotion context table first, then definition/status/usage form,
  qualification conditions, and usage tracking as operational tables with
  responsive compact rows
- condition detail pages use the shared page header, embedded parent reward
  context tables, compact forms, and contextual routes instead of large
  card/list variants
- condition detail shows associated rewards as a compact table above the edit
  form, with related bets/deposits kept after the form as tracking activity
- frontend layout architecture is normalized: the app shell owns viewport
  height, page padding, and broad max width; `main` is the primary vertical
  scroll container and resets on route changes; page-level content uses
  `PageContent`; operational views stay left-aligned; and fixed form action bars
  align with the shell instead of centering independently in the viewport

## Confirmed Product Decisions

- MatBett should feel like a professional finance/ops tool, not a marketing UI.
- Tables are the default pattern for operational datasets.
- Detail routes are primarily edit surfaces; review and comparison happen in
  tables first.
- Rewards and Qualify Conditions are independent technical sections, but navigation groups
  them under Promotions.
- User-facing Spanish copy uses `recompensa(s)` for the technical `Reward`
  entity. Code identifiers, schemas, imports, and routes keep `Reward`,
  `rewards`, and `/rewards`.
- User-facing Spanish copy uses `condición(es) de calificación`, `condición`,
  `condiciones`, and `tracking de calificación` for the technical
  `QualifyCondition` / `QUALIFY_TRACKING` model. Code identifiers, schemas,
  imports, routes, and payload names stay technical.
- Bets means registered bet legs by default. Batch review belongs in
  `/bets/batches`.
- Expanded rows should show related operational records, not duplicate the
  parent form.
- Expanded rows should only be available when related operational records
  exist; do not show disclosure controls for empty secondary content.
- Bet registration metrics (`profit`, `risk`, `yield`) are estimated values
  until settlement; real balance is derived later from bet status.
- The bet operation form only shows `Cálculo estimado` when a coverage scenario
  makes the outcome comparison useful.
- Reward detail routes are edit-first: the persisted reward definition, manual
  status, and usage conditions are edited in one compact form. Promotional
  context is shown first as a small table because parent promotion/phase state
  can affect availability and interpretation. Qualification conditions and usage
  tracking are separate operational tables below it.
- Reward detail must not mix qualification tracking and usage tracking in a
  single generic activity section. Qualification tracking belongs to each
  condition row; usage tracking belongs to the reward usage section.

## Completed Phases

- Phase 1: documentation, grouped navigation, page header, and state primitives.
- Phase 2: reusable `DataTable` with sorting, pagination, loading/empty states,
  actions, and expandable rows.
- Phase 3: Bets flat table and batch table split.
- Phase 4: Conditions table and related activity expansion.
- Phase 5: Rewards table and detail-first reward page with related
  bets/deposits moved into the detail-first flow.
- Phase 6: Promotions table with economic columns and nested rewards.
- Phase 7: `/bets/new` operational form density pass, including scenario setup,
  promotion context assignment, readonly estimated metrics, and compact
  estimated outcome summary.
- Phase 8: Reward detail density pass, including compact definition/usage
  sections, filtered qualification condition table, usage-only tracking, and
  responsive cards for embedded tracking tables below desktop width.
- Phase 9: Table infrastructure consistency pass. Real tabular UIs now use the
  shadcn `Table` primitive as the render base; `DataTable` keeps TanStack for
  behavior and wraps shadcn table primitives for visual consistency.
- Phase 10: Detail/form feedback and responsive table pass. Reward detail now
  acts as the baseline for compact blocked-section feedback, the main
  operational tables have mobile card renderers, and filter/footer controls
  avoid horizontal overflow on narrow screens.
- Phase 11: Parent context pass. Condition detail uses a compact associated
  rewards table; reward detail uses a compact promotional context table. Forms
  remain the primary edit surfaces, and related bets/deposits stay after the
  form as operational tracking.
- Phase 12: Promotion detail density pass. Promotion detail remains edit-first,
  single-phase promotions keep the implicit primary phase hidden, and phase
  reward tables now include qualification, usage, stake, balance, and yield.
- Phase 13: Bets and deposits consistency pass. Deposit list/detail now use the
  real deposit date as the operational date, deposit search is backed by the
  service layer, deposit detail is an edit-first surface, and bet operation
  detail uses the shared header/section/table patterns instead of legacy cards.
- Phase 14: Bookmaker accounts consistency pass. `/bookmaker-accounts` now uses
  the shared operational table pattern, with balances, activity counts, search,
  type filtering, mobile cards, and compact create/edit forms aligned with the
  rest of the app.
- Phase 15: Page layout architecture pass. `RootLayout` owns viewport height,
  horizontal padding, the broad workspace, and the scrollable `main` area;
  `AppMainScrollArea` resets scroll on route changes; `PageContent` is the
  canonical route/content wrapper; legacy `container mx-auto` page wrappers and
  duplicated form-level action-bar padding were removed; and `FormActionBar`
  aligns with the shell/sidebar geometry.
- Phase 16: Viewport-bounded table pass. Primary operational list routes use
  `PageContent fitViewport` with `DataTable fitViewport` so desktop tables keep
  filters and pagination visible while long tables scroll inside the table
  frame. The pattern is auto-height: short tables end after their rows and
  footer instead of stretching to fill the viewport. Embedded tables, detail
  surfaces, expanded subrows, and forms keep the normal page scroll behavior.
- Phase 17: Compact table column pass. Repeated date/time/money/odds/percentage
  cell widths are centralized through `compactTableCellClassName`, and primary
  list plus related tracking/detail tables use tighter comparable numeric
  columns to give descriptive cells more room.
- Phase 18: Mobile navigation/action-bar polish pass. Mobile navigation hides
  decorative horizontal scrollbars and scrolls the active item into view; fixed
  form action bars stack their controls on narrow screens; pages with fixed
  actions reserve extra bottom space so content is not covered.
- Phase 19: Final MVP UI refinement pass. Bet operation detail now resolves to
  the single `/bets/[id]` edit/view surface, table empty states distinguish
  filtered no-results from no-records states, action cells use tooltip-capable
  shared icon buttons, short categorical columns use the compact `label` table
  preset, embedded tables can use intrinsic width, and promotion/reward forms
  avoid duplicate empty-table messaging and technical persistence wording.
- Phase 20: Reward related-activity disclosure pass. Reward list rows receive
  batched tracking counts from the backend read model, and the expandable-row
  control is rendered only for rows with related bet or deposit activity.

## Remaining UI Work

Continue only with concrete regressions, not a redesign:

1. Review Reward detail:
   - promotional context table added above the form
   - continue real-data review for field order and long labels
   - confirm embedded qualification and usage tracking remain readable below
     desktop width
2. Review Conditions:
   - structural pass completed for condition detail context/form/tracking order
   - associated rewards are presented as a compact table, not as a card summary
   - continue only with concrete real-data wording, disabled-action, or
     expanded-row readability issues
3. Review Promotions:
   - structural detail pass completed for compact edit-first layout
   - single-phase promotions keep the primary phase hidden and show rewards
     directly
   - continue only with real-data semantic issues in `Stake`, `Balance`,
     `Yield`, `Apuestas realizadas`, `Depósitos`, or nested reward readability
4. Review Bets and Deposits:
   - structural pass completed for flat bets, bet operations, operation detail,
     deposit list, deposit creation, and deposit detail
   - continue only with concrete real-data issues in column content, amount/date
     semantics, or contextual tracking wording
   - keep `/bets/new` as the accepted base pattern unless a real-data review
     exposes concrete usability issues
5. Review Accounts:
   - structural pass completed for account list and create/edit form
   - table should represent account balances and activity, not only CRUD cards
   - continue only with concrete real-data issues in totals, activity counts,
     filtering, deletion safety, or mobile card readability
6. Finalize table density:
   - compact row padding
   - subtle vertical dividers
   - no unnecessary nested card containers
   - ellipsis for long text
   - icon-only actions with clear tooltips
   - use `compactTableCellClassName` for compact comparable date/time/money/odds
     columns instead of local one-off widths
   - keep shadcn `Table` as the only base for real table markup outside
     third-party primitives such as calendar internals
7. Preserve layout architecture:
   - do not reintroduce centered page wrappers
   - use `PageContent` for route-level content
   - use form width limits only for focused forms, not operational tables
   - keep the document body locked to the viewport and use `main` as the
     primary vertical scroll area
   - reset the main scroll area when route pathname changes
   - keep fixed bottom actions aligned with the shell and reserve bottom space
     in pages that use them
   - keep mobile navigation readable without decorative horizontal scrollbars
     and keep the active item visible after route changes
   - keep fixed action bars stacked and unclipped on narrow screens
8. Preserve viewport table architecture:
   - use `PageContent fitViewport` + `DataTable fitViewport` for primary index
     routes only
   - keep the table auto-height until its content exceeds the available
     viewport height
   - keep embedded/detail/subrow tables on normal flow height
   - keep table headers sticky only inside the shared viewport table frame
   - keep pagination outside the inner row scroll area

## Current Next Step

The MVP UI baseline is closed. The next planned project thread is to return to
`docs/bet-registration-implementation-plan.md` and continue the remaining
matched-betting scenario work.

## Notes

- Keep business logic intact.
- Use shared schemas and backend read models as the source of truth.
- Do not introduce grouped reporting views until the base table system is
  stable.
- If a historical plan disagrees with this document, verify against code and
  update `docs/backlog.md` before implementing.
