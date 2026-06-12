# Frontend Template Foundation

## Purpose

MatBett should leave behind a reusable operational-app frontend foundation. The
business domain can change, but the app shell, navigation, layout, forms,
tables, feedback, and responsive rules should remain portable.

## Layers

- `components/ui`: domain-free primitives and layout components.
- `components/atoms`: domain-free form field adapters, usually wrapping React
  Hook Form and shadcn primitives.
- `components/feedback`: domain-free error, validation, loading, and lifecycle
  feedback patterns.
- `components/molecules/<domain>`: domain composition only. These components
  choose labels, columns, actions, and domain sections, but should not re-create
  base layout mechanics.
- `hooks/api`: API integration hooks.
- `hooks/domain/<domain>`: business/domain behavior for one feature.
- `utils`: cross-feature pure helpers only.

## Layout

- The app shell owns viewport height, sidebar/mobile navigation, `main` scroll,
  and workspace padding.
- `PageContent fitViewport` is the reusable index/workspace variant. It should
  use the full available `main` width.
- Default `PageContent` is for detail-style pages and keeps a broad readable
  maximum width.
- `PageContent variant="form"` is for narrow form flows.
- Fixed form action bars must align to the same shell geometry and rely on
  `PageContent reserveActionBar` for bottom space.
- In form/detail pages, `PageHeader` identifies the page and may host
  destructive entity actions, while `FormActionBar` owns navigation back,
  discard, and submit actions. Do not duplicate back navigation in both places.
- Related-entity navigation belongs in context sections or related tables, not
  in the page header when that context is already visible.

## Tables

- `DataTable` is the reusable operational table base.
- `DataTable variant="embedded"` is the canonical base for related-activity,
  expanded-row, and detail-section tables. Use `surface="plain"` when a parent
  panel/card already owns the border, and keep `surface="bordered"` only when
  the table needs to stand alone.
- `DataTable mobileBreakpoint` controls where desktop table rows switch to the
  mobile row renderer. Dense primary tables usually stay at `xl`; smaller
  embedded tables such as operation events can switch earlier.
- Views configure columns through TanStack `ColumnDef.meta.table`; they should
  not duplicate table sizing mechanics in cell JSX.
- Column meta describes intent: identity, description, status, date, datetime,
  time, money, odds, percent, rate, count, or actions.
- Text-heavy identity/description columns are the only presets that grow by
  default. Compact operational columns keep fixed minimums so dates, times,
  metrics, counts, statuses, and actions stay comparable across tables.
- Action columns must declare their icon capacity through `actionSlots` instead
  of local `minWidth` values.
- `DataTable` owns column sizing, alignment, truncation wrappers, header/footer,
  pagination, empty/loading states, desktop table rendering, and mobile-row
  fallback.
- `DataTable` treats the sum of configured column minimums as a real table
  minimum. Wide workspaces fill the available width; insufficient viewports use
  internal table overflow or the mobile-row fallback instead of clipping cell
  contents.
- Primary index tables can use `widthMode="capped"` to keep ultrawide screens
  readable without stretching sparse columns across the full workspace. The cap
  is a view-level visual default, remains left-aligned, and can expose the
  shared width toggle with a per-table local preference key.
- Table view controls such as capped/full-width mode live in the persistent
  `DataTable` footer. Filter bars should contain only filter controls, while
  the footer owns compact counts, page size, pagination, and table-view tools.
- Text columns should truncate inside their assigned cell. Numeric columns
  should stay compact, right-aligned, and comparable; long content should never
  force a cell, input, or select past its assigned column.
- Use `TableMetricValue` for domain-free numeric table values such as money,
  odds, percentages, counts, and balances. Do not add `min-w-*` inside metric
  cells rendered by `DataTable`; the column meta owns width. Use
  `layout="inline"` only for non-table trailing metrics in dashboard/list rows.
- Keep `compactTableCellClassName` for manual or embedded tables that do not
  participate in `DataTable` column meta.
- Primary index routes should provide `renderMobileRow` when the table would be
  too dense on narrow screens.

## Secondary Surfaces

- Use `OperationalSection`, `OperationalList`, and `OperationalListItem` for
  domain-free dashboard/detail lists where rows need a text area plus a trailing
  metric or status.
- Related bets/deposits, promotion rewards, reward activity, qualification
  condition expanded rows, and bet operation event/leg tables should reuse
  `DataTable variant="embedded"` rather than local shadcn `Table` markup.
- Expanded-row content should avoid double borders and independent horizontal
  scroll wrappers. The parent panel owns the surface; the embedded table owns
  column sizing and mobile fallback.

## Typography And Navigation

- Use `operationalTextClassNames` for shared UI text roles: section title,
  section description, table header/body, row primary/secondary, micro label,
  and metric emphasis.
- Section titles in operational surfaces should stay compact
  (`text-sm font-semibold`). Reserve larger headings for page headers and form
  section cards.
- Table headers should use the shared muted 11px semibold style; table bodies
  use `text-[13px]` by default and `text-xs` for embedded tables.
- Navigation IA is: `Inicio` first, then `Operativa` (`Apuestas`, `Depósitos`,
  `Cuentas`), then `Ciclo promocional` (`Promociones`, `Recompensas`,
  `Condiciones de calificación`). Mobile navigation is the same order,
  flattened horizontally with the active item scrolled into view.

## Forms

- Field atoms must never expand beyond their assigned grid/cell.
- Form atoms own required markers, warning/error visual state, tooltip support,
  and safe truncation.
- Complex forms keep the shell/content split: shell creates the form and content
  renders sections and domain hooks.
- `FormSectionCard`, `FormFieldGrid`, `FormActionBar`, validation banners, and
  API error banners are the reusable form foundation.
- Related creation actions live with the relationship they create. Existing
  related records use a compact section header action; empty relationships use a
  single dashed empty-state surface with the action inside.

## Domain Boundary

- Domain views decide which data appears and in what order.
- Domain hooks own business synchronization and calculations.
- Shared UI components do not import MatBett domain schemas, API hooks, or
  business helpers.
- When a feature needs a new pattern, first decide whether it belongs to the
  reusable foundation or only to that domain.
