import { cn } from "@/lib/utils";

export type CompactTableCellKind =
  | "date"
  | "datetime"
  | "time"
  | "money"
  | "odds"
  | "percent"
  | "rate";

export type DataTableColumnKind =
  | "identity"
  | "description"
  | "label"
  | "status"
  | "date"
  | "datetime"
  | "time"
  | "money"
  | "odds"
  | "percent"
  | "rate"
  | "count"
  | "actions";

export type DataTableColumnAlign = "left" | "center" | "right";
export type DataTableActionSlots = 1 | 2 | 3 | 4;

export type DataTableColumnMeta = {
  kind?: DataTableColumnKind;
  minWidth?: number;
  maxWidth?: number;
  weight?: number;
  align?: DataTableColumnAlign;
  truncate?: boolean;
  grow?: boolean;
  actionSlots?: DataTableActionSlots;
};

export type ResolvedDataTableColumnMeta = Required<
  Pick<
    DataTableColumnMeta,
    "minWidth" | "weight" | "align" | "truncate" | "grow"
  >
> &
  Pick<DataTableColumnMeta, "kind" | "maxWidth" | "actionSlots">;

const dataTableColumnDefaults: Record<
  DataTableColumnKind,
  ResolvedDataTableColumnMeta
> = {
  identity: {
    kind: "identity",
    minWidth: 180,
    weight: 1.8,
    align: "left",
    truncate: true,
    grow: true,
  },
  description: {
    kind: "description",
    minWidth: 160,
    weight: 1.4,
    align: "left",
    truncate: true,
    grow: true,
  },
  label: {
    kind: "label",
    minWidth: 88,
    weight: 0.55,
    align: "left",
    truncate: true,
    grow: false,
  },
  status: {
    kind: "status",
    minWidth: 112,
    weight: 0.8,
    align: "left",
    truncate: false,
    grow: false,
  },
  date: {
    kind: "date",
    minWidth: 96,
    weight: 0.55,
    align: "left",
    truncate: true,
    grow: false,
  },
  datetime: {
    kind: "datetime",
    minWidth: 116,
    weight: 0.65,
    align: "left",
    truncate: true,
    grow: false,
  },
  time: {
    kind: "time",
    minWidth: 80,
    weight: 0.5,
    align: "left",
    truncate: true,
    grow: false,
  },
  money: {
    kind: "money",
    minWidth: 96,
    weight: 0.75,
    align: "right",
    truncate: false,
    grow: false,
  },
  odds: {
    kind: "odds",
    minWidth: 72,
    weight: 0.55,
    align: "right",
    truncate: false,
    grow: false,
  },
  percent: {
    kind: "percent",
    minWidth: 84,
    weight: 0.6,
    align: "right",
    truncate: false,
    grow: false,
  },
  rate: {
    kind: "rate",
    minWidth: 64,
    weight: 0.45,
    align: "right",
    truncate: false,
    grow: false,
  },
  count: {
    kind: "count",
    minWidth: 64,
    weight: 0.5,
    align: "right",
    truncate: false,
    grow: false,
  },
  actions: {
    kind: "actions",
    minWidth: 48,
    weight: 0.65,
    align: "right",
    truncate: false,
    grow: false,
    actionSlots: 1,
  },
};

const fallbackDataTableColumnMeta: ResolvedDataTableColumnMeta = {
  minWidth: 120,
  weight: 1,
  align: "left",
  truncate: true,
  grow: false,
};

const compactTableCellWidthClassName: Record<CompactTableCellKind, string> = {
  date: "min-w-[96px]",
  datetime: "min-w-[116px]",
  time: "min-w-[80px]",
  money: "min-w-[96px]",
  odds: "min-w-[72px]",
  percent: "min-w-[84px]",
  rate: "min-w-[64px]",
};

const dataTableActionSlotWidths: Record<DataTableActionSlots, number> = {
  1: 48,
  2: 80,
  3: 108,
  4: 138,
};

export function compactTableCellClassName(
  kind: CompactTableCellKind,
  className?: string
) {
  return cn(
    compactTableCellWidthClassName[kind],
    "tabular-nums whitespace-nowrap",
    kind === "date" || kind === "datetime" || kind === "time"
      ? "truncate"
      : "text-right font-medium",
    className
  );
}

export function resolveDataTableColumnMeta(
  meta?: DataTableColumnMeta
): ResolvedDataTableColumnMeta {
  const preset = meta?.kind ? dataTableColumnDefaults[meta.kind] : undefined;
  const actionSlotWidth =
    meta?.kind === "actions" && meta.actionSlots
      ? dataTableActionSlotWidths[meta.actionSlots]
      : undefined;
  const explicitMinWidth = meta?.minWidth;

  return {
    ...fallbackDataTableColumnMeta,
    ...preset,
    ...meta,
    minWidth: explicitMinWidth ?? actionSlotWidth ?? preset?.minWidth ?? 120,
  };
}

export function dataTableColumnMeta(
  kind: DataTableColumnKind,
  overrides: Omit<DataTableColumnMeta, "kind"> = {}
): DataTableColumnMeta {
  return {
    kind,
    ...overrides,
  };
}
