# Matbett UI Rules

## Scope

Operational UI rules for the current MatBett product.

These rules are grounded in the existing codebase, shared schemas, routes, and
forms. They define how current entities should be navigated, displayed, edited,
and compared across the app.

Relationship to other docs:

- `docs/frontend-visual-direction.md` defines the visual tone and interaction
  intent.
- `docs/ui-consolidation-plan.md` tracks migration order and implementation
  phases.
- `UI_RULES.md` defines the reusable product UI rules that screens should
  follow.

## Product Tone

The UI must feel:

- operational
- clear
- trustworthy
- dense enough for efficient work
- optimized for scanning statuses, dates, and amounts
- safer than flashy

This is a finance/ops tool. It is not a marketing product.

## Terminology

- Use `recompensa` and `recompensas` in user-facing Spanish UI copy for the
  concept represented by the technical `Reward` model.
- Use `condición de calificación` and `condiciones` in user-facing Spanish UI
  copy for the concept represented by the technical `QualifyCondition` model.
- Keep `Reward`, `rewards`, `/rewards`, `QualifyCondition`,
  `qualify-conditions`, `QUALIFY_TRACKING`, and similar technical names for code
  identifiers, schemas, imports, routes, payloads, and implementation
  references.
- Do not use `QC`, `QCs`, or `QT` as primary visible UI copy. Prefer
  `Condiciones`, `Condición`, `Calificación`, or `Tracking de calificación`
  depending on context.

## Navigation Rules

- Use a stable app shell with a primary navigation area visible on desktop.
- Group related sections visually; do not flatten every section into one row of
  equal links.
- Keep promotions, recompensas, and condiciones de calificación as independent
  sections, but group them under the same parent area in navigation.
- Show the current section through a clear active state.
- Keep the current section title and primary page actions near the top of the
  content area.
- On mobile, horizontal navigation should keep the active item in view and hide
  decorative scrollbars while preserving horizontal scrolling.
- Prefer page-level navigation and direct links to related records over nested
  modal workflows for large operational forms.
- Use back links sparingly. Prefer stable section routes over ad hoc browser
  back behavior.

## Page Header Rules

- Every page should have a concise operational title.
- Description text should be short and only present when it reduces mistakes or
  clarifies workflow.
- Primary actions belong in the header row when they apply to the whole page.
- Secondary counts, totals, or contextual metadata may sit below the title in a
  compact meta row.
- Do not use oversized hero headers or decorative summary cards.
- In editable detail pages that use `FormActionBar`, do not duplicate `Volver`
  in the page header. `FormActionBar` owns `Volver`, `Descartar`, and
  `Guardar/Actualizar/Crear`.
- Entity-level destructive actions such as `Eliminar promoción` may remain in
  the page header because they affect the whole persisted record and require
  confirmation.
- Links to related entities such as `Ver promoción` should live in the related
  context section or table when such a section exists, not as a second action in
  the page header.

## Page Layout Rules

- The app shell owns viewport height, horizontal page padding, and the primary
  `main` scroll area. Width limits belong to `PageContent` variants, not to the
  shell wrapper.
- The document body should not be the primary operational scroll container.
  Keep the shell fixed to the viewport and scroll inside `main`.
- The main scroll container should reset to top when the route pathname changes.
- Page routes and page-content molecules must not add `container`, `mx-auto`, or
  duplicated page padding.
- Use `PageContent` as the canonical page wrapper for route-level content.
- `PageContent` must stay left-aligned. Do not center operational pages inside
  the available workspace.
- Use `PageContent fitViewport` for primary index/table workspaces that should
  use the full available `main` width.
- Use default `PageContent` for detail/review pages that should keep a broad
  readable maximum width.
- Use `PageContent variant="form"` for focused create/edit forms that do not
  need the full table workspace.
- Use `PageContent reserveActionBar` when a fixed bottom action bar is present
  so the bar never covers the final form/table content.
- Forms that render `FormActionBar` must rely on their page-level
  `PageContent reserveActionBar`; they should not add their own `pb-*` action
  bar padding.
- The fixed form action bar must align to the same shell width and left edge as
  the page content, including the desktop sidebar offset.
- On mobile, fixed form action bars should stack navigation and submit actions
  into separate rows so destructive/submit buttons never overflow the viewport.
- Reserve bottom space with safe-area awareness when fixed actions are present.
- On wide screens, unused space should remain on the right of the workspace
  rather than centering content and breaking scan alignment.
- Use `PageContent fitViewport` only for primary operational list routes where
  the table is the main workspace. Do not use it for detail forms, subrows, or
  embedded tables.
- Primary operational list tables may use `DataTable fitViewport` on desktop as
  an auto-height table capped by the available viewport. Short tables should end
  after their rows and footer; long tables should scroll rows inside the table
  frame while filters/header and pagination remain visible. Mobile/tablet keeps
  the normal `main` scroll and card/table adaptation.
- On very wide screens, primary operational list tables should prefer
  `DataTable widthMode="capped"` with a route-appropriate `cappedWidthPx` over
  stretching sparse columns across the full workspace. The table stays
  left-aligned and may expose the shared width toggle to let the user expand it
  to the full workspace.
- Table layout controls such as the capped/full-width toggle belong in the
  persistent `DataTable` footer, not in filter bars. Filter bars should stay
  focused on filtering.
- Do not add ad hoc vertical scroll containers to tables. If a list needs
  viewport behavior, use the shared `PageContent fitViewport` +
  `DataTable fitViewport` pairing.

## Tables

- Tables are the default pattern for operational lists.
- `DataTable` is the reusable base for operational index tables. Views should
  configure column intent through TanStack `ColumnDef.meta.table` instead of
  reimplementing sizing, truncation, alignment, or responsive mechanics in each
  table.
- Use card grids only when the primary job is browsing a small set of records,
  not comparing dense values.
- Prefer compact row density over spacious rows once readability is preserved.
- Columns should privilege comparison:
  - identity
  - status
  - dates
  - monetary amounts
  - progress
  - available actions
- Numeric values should be right-aligned.
- Descriptive columns should be fluid: they receive a minimum, can absorb extra
  workspace width, and truncate long content with ellipsis inside the cell.
- Compact numeric/date/status/action columns should stay comparable and avoid
  expanding just because the viewport is wide.
- In `DataTable`, comparable columns such as `Fecha`, `Hora`, `Stake`,
  `Cuota`, `Balance`, `Valor`, `Importe`, `Yield`, counters, and actions
  should declare their intent through `dataTableColumnMeta`; do not add local
  `min-w-*`, `max-w-*`, or fixed `w-*` classes inside the cell unless a
  specific embedded layout requires it.
- `DataTable` must respect the sum of configured column minimums as a real
  table minimum. Wide desktops should see the table use the workspace without
  default horizontal scroll; viewports that cannot fit the minimum should use
  internal table overflow or mobile cards instead of clipping numeric values.
- When using `widthMode="capped"`, the effective table frame width must be at
  least the sum of configured column minimums. User-expanded width is a view
  preference only; do not use it to change column definitions or domain layout.
- `DataTable` footers should stay compact: show the current range/count in
  short form, keep page-size controls grouped with pagination, and use icon
  buttons with accessible labels/tooltips for page navigation.
- Use `TableMetricValue` for comparable numeric values rendered inside
  `DataTable`. Metrics should be right-aligned, tabular, single-line, and not
  impose internal `min-w-*` values that conflict with the table column.
- Keep `compactTableCellClassName` for manual or embedded tables that do not use
  `DataTable` column meta.
- Date and time should be separated when the time is operationally relevant.
  For lifecycle/timeframe views, prefer explicit deadline columns such as
  `Inicio`, `Fin`, `Calificación hasta`, and `Uso hasta`.
- Context cells should use one primary line and at most one short secondary
  line.
- Use `font-medium` for the primary datum in a cell and muted `text-xs` for
  secondary context.
- Avoid vertical stacks of multiple secondary lines in table cells unless the
  data would otherwise become ambiguous.
- Status fields should render as semantic badges.
- Empty states must explain the absence of records and provide the primary next
  action if one exists.
- Loading states should preserve the page structure and avoid large blank areas.
- Row-level actions belong in a compact trailing column and should be
  iconographic.
- Disabled actions should remain visible and explain the primary blocking reason
  without long inline prose.
- Expandable subrows are appropriate for related operational records such as
  bets or deposits under a recompensa, condición de calificación, or promotion.
- If an expanded row contains only one related dataset, render the subtable
  directly without wrapping it in an extra card/panel.
- Keep vertical dividers subtle and subject to visual re-evaluation; do not
  turn tables into heavy spreadsheet grids.
- On narrow screens, operational tables that are too wide should switch to
  compact cards with the same primary facts and actions instead of forcing a
  cramped table.

## Forms

- Forms should use a shell plus content pattern:
  - the shell creates the RHF form instance and provider
  - content composes sections and domain hooks
- Labels, field sizes, required marks, helper text, and validation placement
  should stay consistent across forms.
- Use `FormFieldGrid` for standard editable field rows. It should render one
  field per row on mobile, two on tablet, and up to four on desktop so a normal
  input never occupies more than one quarter of the available form width.
- Do not force long text fields, textareas, explanatory blocks, tables, filters,
  metrics, or read-only detail grids into `FormFieldGrid`; keep those in layouts
  sized for their content.
- Group related fields into compact sections.
- Place section actions on the same row as the section title when screen width
  allows. Stack vertically only on narrow layouts.
- Disabled or read-only sections must explain why they are locked.
- Use inline derived values and calculation summaries where they reduce errors.
- Keep dangerous actions visually distinct from normal submit actions.
- Prefer explicit confirmations for destructive actions, not for normal save.
- Creation actions for related records belong to the related section: in the
  section header when records exist, or inside the empty-state card when the
  relationship is empty. If the parent record is not persisted yet, show a
  `guarda primero` empty state without a creation button.

## Form Access And Feedback

- Use status badges only for domain statuses and compact type/context labels.
- Do not use repeated badges to explain the same read-only reason across several
  form sections.
- Show lifecycle warnings and locks in one compact global summary near the top of
  the form, after validation/API feedback and before editable sections.
- Lifecycle summary items should be semantic chips such as `Fuera de plazo`,
  `Configuración bloqueada`, `Estado bloqueado`, or `Tracking bloqueado`.
- Lifecycle chips must be click/focus accessible and open a popover with the
  detailed reason, so the same pattern works on desktop and mobile.
- When lifecycle rules make form sections unavailable, show only a minimal lock
  icon in the affected section header. Do not repeat the full reason in every
  section.
- Avoid full-width read-only banners for routine lifecycle locks. Use banners
  for validation errors, API errors, or exceptional high-risk states.
- When only one field or action is unavailable, explain the reason with that
  field/action tooltip instead of adding another banner or badge.
- Keep manual status controls visually normal when they remain editable, even if
  the surrounding configuration is read-only.
- Use `Alert` only for real validation/API/risk states, not for routine
  lifecycle warnings or read-only explanations.

## Cards vs Tables vs Detail Rows

- Use tables for lists and review workflows.
- Use cards only for:
  - grouping a bounded set of related controls
  - displaying compact contextual summaries
  - isolated empty-state or feedback surfaces
- Use detail rows or compact info grids for read-only record metadata inside
  detail/edit pages.
- Do not solve table-shaped problems with large padded cards.

## Typography

- Favor a restrained product hierarchy:
  - page title
  - section title
  - table/header labels
  - helper text
- Keep dense operational text at predictable sizes.
- Do not use oversized typography that weakens information hierarchy.
- Use muted text only for secondary context, never for important values.

## Spacing

- Prefer compact spacing with clear grouping.
- Avoid large empty vertical gaps between operational sections.
- Use borders and spacing to separate regions instead of oversized cards.
- Table density should favor efficient scanning over decorative breathing room.

## Semantic Color Rules

- Green: successful or completed outcomes
  - `COMPLETED`
  - `FULFILLED`
  - `USED`
  - `WON`
- Amber: pending, qualifying, or work in progress
  - `PENDING`
  - `QUALIFYING`
  - `PENDING_TO_CLAIM`
  - `CLAIMED`
- Blue: active informational states
  - `ACTIVE`
  - `RECEIVED`
  - `IN_USE`
  - neutral zero values in calculation summaries
- Red: failed, expired, destructive, or blocking
  - `FAILED`
  - `EXPIRED`
  - `LOST`
  - destructive actions
- Gray: inactive or structurally unavailable
  - `NOT_STARTED`
  - disabled, archived, or non-actionable states

Keep these meanings stable across entities.

## Feedback States

- Show validation errors near the form and, where needed, in a summary banner.
- Show API errors separately from validation errors.
- Explain why blocked actions are unavailable near the blocked area.
- Use warnings for real inconsistencies, not for routine guidance.
- Avoid duplicate instructional copy.
- Status selectors must always have a value. Disabled status options should stay
  on one line; show blocking reasons in the field tooltip, not as a second line
  in the dropdown and not as a second icon beside the label.

## Domain Presentation Rules

- `Bets`:
  - default list shape is a flat table of registered legs
  - emphasize placed date, promotional context, reward/recompensa role, status, stake,
    odds, bookmaker account, settled balance, and actions
  - theoretical profit, risk, and yield belong in batch/detail review unless
    specifically needed for the flat list
  - in the bet operation form, `profit`, `risk`, and `yield` are estimated
    readonly metrics; render them as tabular text, not editable-looking inputs
  - `Cálculo estimado` should appear only when a coverage scenario makes outcome
    comparison useful, and should focus on possible outcomes instead of
    duplicating the editable leg table
  - aggregated batch review lives in `/bets/batches`
- `Deposits` / depósitos:
  - use the real movement date (`date`) as the operational date in tables,
    filters, sorting, detail headers, and tracking views
  - keep `createdAt` as audit metadata only; do not use it as the primary
    visible deposit date
  - list/detail should prioritize date, amount, account, promotional context,
    code, and available actions
  - detail routes are edit-first and should show context before the compact
    deposit form
- `Qualify Conditions` / condiciones de calificación:
  - list should prioritize timeframe, parent promotion/recompensa, condition type,
    condition details, status, progress, related records, and contextual actions
- `Rewards` / recompensas:
  - list should prioritize parent promotion/phase, type, state, value,
    qualification deadline/progress, usage deadline/progress, compact usage
    state, balance, and actions
  - detail should start with the compact persisted form for definition, manual
    status, and usage conditions
  - qualification conditions belong in a table filtered to the reward and should
    reuse the same row expansion/actions as the global condition list
  - qualification tracking belongs under each condition row; usage tracking
    belongs in its own reward usage table
  - avoid generic summary/activity cards that mix qualification and usage data
- `Promotions`:
  - list should prioritize timeframe, name, bookmaker account, status, reward
    count, related bets/deposits, real stake, balance, yield, and expandable
    rewards
- Detail routes are primarily edit surfaces, not browsing surfaces. Browsing
  should happen in lists/tables first.

## Implementation Rules

- Reuse existing shared schemas, routes, and terminology.
- Prefer refactoring existing components over introducing parallel component
  systems.
- Keep generic UI primitives in `apps/frontend/src/components/ui`.
- Keep feature-specific render composition in feature folders under
  `apps/frontend/src/components`.
- Keep reusable table, page header, status, and state components generic and
  sober.
- When a better operational pattern is introduced, reuse it instead of creating
  one more screen-specific variant.
