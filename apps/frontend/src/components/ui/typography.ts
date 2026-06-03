export const operationalTextClassNames = {
  sectionTitle: "text-sm font-semibold",
  sectionDescription: "text-muted-foreground text-sm leading-5",
  tableHeader:
    "text-muted-foreground h-auto min-w-0 overflow-hidden text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap",
  tableBody: "text-[13px]",
  embeddedTableBody: "text-[13px]",
  rowPrimary: "font-medium",
  rowSecondary: "text-muted-foreground text-xs",
  rowMeta: "text-muted-foreground text-[11px]",
  microLabel:
    "text-muted-foreground text-[11px] font-medium tracking-[0.06em] uppercase",
  metric: "font-medium tabular-nums",
  summaryMetric: "font-semibold tabular-nums",
} as const;
