import { cn } from "@/lib/utils";

export type CompactTableCellKind =
  | "date"
  | "time"
  | "money"
  | "odds"
  | "percent";

export type DataTableColumnKind =
  | "identity"
  | "description"
  | "status"
  | "date"
  | "time"
  | "money"
  | "odds"
  | "percent"
  | "count"
  | "actions";

export type DataTableColumnAlign = "left" | "center" | "right";

export type DataTableColumnMeta = {
  kind?: DataTableColumnKind;
  minWidth?: number;
  maxWidth?: number;
  weight?: number;
  align?: DataTableColumnAlign;
  truncate?: boolean;
};

export type ResolvedDataTableColumnMeta = Required<
  Pick<DataTableColumnMeta, "minWidth" | "weight" | "align" | "truncate">
> &
  Pick<DataTableColumnMeta, "kind" | "maxWidth">;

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
  },
  description: {
    kind: "description",
    minWidth: 160,
    weight: 1.4,
    align: "left",
    truncate: true,
  },
  status: {
    kind: "status",
    minWidth: 112,
    weight: 0.8,
    align: "left",
    truncate: false,
  },
  date: {
    kind: "date",
    minWidth: 80,
    weight: 0.55,
    align: "left",
    truncate: true,
  },
  time: {
    kind: "time",
    minWidth: 72,
    weight: 0.5,
    align: "left",
    truncate: true,
  },
  money: {
    kind: "money",
    minWidth: 104,
    weight: 0.75,
    align: "right",
    truncate: false,
  },
  odds: {
    kind: "odds",
    minWidth: 80,
    weight: 0.55,
    align: "right",
    truncate: false,
  },
  percent: {
    kind: "percent",
    minWidth: 88,
    weight: 0.6,
    align: "right",
    truncate: false,
  },
  count: {
    kind: "count",
    minWidth: 80,
    weight: 0.5,
    align: "right",
    truncate: false,
  },
  actions: {
    kind: "actions",
    minWidth: 104,
    weight: 0.65,
    align: "right",
    truncate: false,
  },
};

const fallbackDataTableColumnMeta: ResolvedDataTableColumnMeta = {
  minWidth: 120,
  weight: 1,
  align: "left",
  truncate: true,
};

const compactTableCellWidthClassName: Record<CompactTableCellKind, string> = {
  date: "min-w-[80px]",
  time: "min-w-[72px]",
  money: "min-w-[80px]",
  odds: "min-w-[64px]",
  percent: "min-w-[72px]",
};

export function compactTableCellClassName(
  kind: CompactTableCellKind,
  className?: string
) {
  return cn(
    compactTableCellWidthClassName[kind],
    "tabular-nums whitespace-nowrap",
    kind === "date" || kind === "time" ? "truncate" : "text-right font-medium",
    className
  );
}

export function resolveDataTableColumnMeta(
  meta?: DataTableColumnMeta
): ResolvedDataTableColumnMeta {
  const preset = meta?.kind ? dataTableColumnDefaults[meta.kind] : undefined;

  return {
    ...fallbackDataTableColumnMeta,
    ...preset,
    ...meta,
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
