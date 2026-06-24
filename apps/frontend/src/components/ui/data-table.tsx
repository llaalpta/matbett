"use client";

import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  type ColumnDef,
  type ExpandedState,
  type OnChangeFn,
  functionalUpdate,
  type PaginationState,
  type Row,
  type RowData,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import {
  Fragment,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  type DataTableColumnMeta,
  resolveDataTableColumnMeta,
} from "./table-cell-layout";
import { operationalTextClassNames } from "./typography";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    table?: DataTableColumnMeta;
  }
}

type DataTableProps<TData> = {
  columns: Array<ColumnDef<TData>>;
  data: TData[];
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
  rowCount?: number;
  pageCount?: number;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  emptyState?: ReactNode;
  toolbar?: ReactNode;
  getRowId?: (originalRow: TData, index: number, parent?: Row<TData>) => string;
  getRowCanExpand?: (row: Row<TData>) => boolean;
  renderExpandedRow?: (row: Row<TData>) => ReactNode;
  renderMobileRow?: (row: Row<TData>) => ReactNode;
  mobileSummary?: ReactNode;
  className?: string;
  fitViewport?: boolean;
  tableClassName?: string;
  showFooter?: boolean;
  variant?: "default" | "embedded";
  surface?: "bordered" | "plain" | "subtle";
  mobileBreakpoint?: "sm" | "md" | "lg" | "xl";
  widthMode?: "fill" | "intrinsic" | "capped";
  cappedWidthPx?: number;
  allowWidthToggle?: boolean;
  widthPreferenceKey?: string;
};

const tableVisibilityByBreakpoint = {
  sm: "hidden sm:block",
  md: "hidden md:block",
  lg: "hidden lg:block",
  xl: "hidden xl:block",
} as const;

const mobileVisibilityByBreakpoint = {
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
} as const;

const widthToggleVisibilityByBreakpoint = {
  sm: "hidden sm:flex",
  md: "hidden md:flex",
  lg: "hidden lg:flex",
  xl: "hidden xl:flex",
} as const;

function toDataTableDomIdPart(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

function getAccessibleColumnLabel(columnId: string) {
  if (columnId === "actions") {
    return "Acciones";
  }

  if (columnId === "expand") {
    return "Detalles";
  }

  if (columnId === "select") {
    return "Seleccionar";
  }

  return null;
}

export const dataTableWidthPresets = {
  compact: 1080,
  standard: 1160,
  wide: 1240,
  dense: 1300,
  extraWide: 1320,
} as const;

type DataTableFooterButtonProps = {
  label: string;
  disabled?: boolean;
  icon: ReactNode;
  onClick: () => void;
};

function DataTableFooterButton({
  label,
  disabled,
  icon,
  onClick,
}: DataTableFooterButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={label}
            className="h-8 w-8 px-0"
            disabled={disabled}
            onClick={onClick}
          >
            {icon}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  );
}

export function DataTable<TData>({
  columns,
  data,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  rowCount,
  pageCount,
  pageSizeOptions = [10, 20, 50],
  isLoading,
  emptyState,
  toolbar,
  getRowId,
  getRowCanExpand,
  renderExpandedRow,
  renderMobileRow,
  mobileSummary,
  className,
  fitViewport = false,
  tableClassName,
  showFooter = true,
  variant = "default",
  surface = "bordered",
  mobileBreakpoint = "xl",
  widthMode = "fill",
  cappedWidthPx = 1280,
  allowWidthToggle = false,
  widthPreferenceKey,
}: DataTableProps<TData>) {
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [isWidthExpanded, setIsWidthExpanded] = useState(false);
  const pageSizeSelectId = useId();
  const tableAccessibilityId = useId();
  const isCappedWidthMode = widthMode === "capped";
  const widthStorageKey =
    isCappedWidthMode && widthPreferenceKey
      ? `matbett:data-table-width:${widthPreferenceKey}`
      : undefined;

  const resolvedPagination = pagination ?? { pageIndex: 0, pageSize: 20 };
  const resolvedSorting = sorting ?? [];
  const tableHeaderIdPrefix = `data-table-${toDataTableDomIdPart(
    tableAccessibilityId
  )}`;
  const getColumnHeaderId = (columnId: string) =>
    `${tableHeaderIdPrefix}-header-${toDataTableDomIdPart(columnId)}`;

  const totalPages = Math.max(
    1,
    pageCount ??
      Math.ceil((rowCount ?? data.length) / resolvedPagination.pageSize)
  );

  const handleExpandedChange: OnChangeFn<ExpandedState> = (updater) => {
    setExpanded((current) => {
      const nextExpanded = functionalUpdate(updater, current);

      if (nextExpanded === true) {
        return nextExpanded;
      }

      const expandedEntries = Object.entries(nextExpanded).filter(
        ([, isExpanded]) => isExpanded
      );

      if (expandedEntries.length <= 1) {
        return nextExpanded;
      }

      const newlyExpandedRowId = expandedEntries.find(([rowId, isExpanded]) => {
        if (!isExpanded) {
          return false;
        }

        return current === true ? false : !current[rowId];
      })?.[0];

      if (newlyExpandedRowId) {
        return { [newlyExpandedRowId]: true };
      }

      const [fallbackRowId] = expandedEntries[0];
      return fallbackRowId ? { [fallbackRowId]: true } : {};
    });
  };

  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowId,
    getRowCanExpand,
    enableSortingRemoval: false,
    manualSorting: Boolean(onSortingChange),
    manualPagination: Boolean(onPaginationChange),
    onSortingChange,
    onPaginationChange,
    onExpandedChange: handleExpandedChange,
    pageCount: totalPages,
    state: {
      sorting: resolvedSorting,
      pagination: resolvedPagination,
      expanded,
    },
  });

  const visibleHeaders = useMemo(
    () =>
      table.getFlatHeaders().filter((header) => header.column.getIsVisible())
        .length || 1,
    [table]
  );
  const hasColumnFooter = table
    .getFooterGroups()
    .some((footerGroup) =>
      footerGroup.headers.some(
        (header) =>
          !header.isPlaceholder && header.column.columnDef.footer !== undefined
      )
    );
  const rows = table.getRowModel().rows;
  const cellPaddingClassName = "px-2.5 py-1.5";
  const visibleLeafColumns = table
    .getAllLeafColumns()
    .filter((column) => column.getIsVisible());
  const resolvedColumnMetaById = useMemo(
    () =>
      new Map(
        visibleLeafColumns.map((column) => [
          column.id,
          resolveDataTableColumnMeta(column.columnDef.meta?.table),
        ])
      ),
    [visibleLeafColumns]
  );
  const totalColumnMinWidth = visibleLeafColumns.reduce((sum, column) => {
    return sum + (resolvedColumnMetaById.get(column.id)?.minWidth ?? 120);
  }, 0);
  const totalFixedColumnMinWidth = visibleLeafColumns.reduce((sum, column) => {
    const columnMeta = resolvedColumnMetaById.get(column.id);

    if (columnMeta?.grow) {
      return sum;
    }

    return sum + (columnMeta?.minWidth ?? 120);
  }, 0);
  const totalGrowColumnWeight = visibleLeafColumns.reduce((sum, column) => {
    const columnMeta = resolvedColumnMetaById.get(column.id);

    if (!columnMeta?.grow) {
      return sum;
    }

    return sum + columnMeta.weight;
  }, 0);
  const tableUsesFillSizing =
    widthMode === "fill" || widthMode === "capped" || isWidthExpanded;
  const tableFrameStyle:
    | (CSSProperties & {
        "--data-table-capped-width"?: string;
      })
    | undefined = isCappedWidthMode
    ? {
        "--data-table-capped-width": `max(${cappedWidthPx}px, ${totalColumnMinWidth}px)`,
        width: isWidthExpanded
          ? "100%"
          : "min(100%, var(--data-table-capped-width))",
      }
    : undefined;
  const tableStyle: CSSProperties & {
    "--data-table-min-width": string;
  } = {
    "--data-table-min-width": `${totalColumnMinWidth}px`,
    minWidth: tableUsesFillSizing
      ? "max(100%, var(--data-table-min-width))"
      : "var(--data-table-min-width)",
    width:
      widthMode === "intrinsic" ? "var(--data-table-min-width)" : undefined,
  };
  const showWidthToggle = isCappedWidthMode && allowWidthToggle;
  const widthToggleLabel = isWidthExpanded
    ? "Ancho recomendado"
    : "Expandir tabla";
  const WidthToggleIcon = isWidthExpanded ? Minimize2 : Maximize2;

  useEffect(() => {
    if (!widthStorageKey) {
      return;
    }

    try {
      setIsWidthExpanded(
        window.localStorage.getItem(widthStorageKey) === "expanded"
      );
    } catch {
      setIsWidthExpanded(false);
    }
  }, [widthStorageKey]);

  const handleWidthToggle = () => {
    const next = !isWidthExpanded;

    setIsWidthExpanded(next);

    if (widthStorageKey) {
      try {
        window.localStorage.setItem(
          widthStorageKey,
          next ? "expanded" : "capped"
        );
      } catch {
        // Local storage can be unavailable in restricted browser contexts.
      }
    }
  };

  if (isLoading && data.length === 0) {
    return <LoadingState label="Cargando registros..." />;
  }

  const widthToggleControl = showWidthToggle ? (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={isWidthExpanded}
          aria-label={widthToggleLabel}
          className={cn(
            "shrink-0",
            widthToggleVisibilityByBreakpoint[mobileBreakpoint]
          )}
          onClick={handleWidthToggle}
        >
          <WidthToggleIcon className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{widthToggleLabel}</TooltipContent>
    </Tooltip>
  ) : null;

  return (
    <div
      style={tableFrameStyle}
      className={cn(
        "max-w-full space-y-2.5",
        widthMode === "intrinsic" && "w-fit max-w-full",
        fitViewport &&
          "xl:flex xl:min-h-0 xl:shrink xl:flex-col xl:gap-2.5 xl:space-y-0",
        className
      )}
    >
      {toolbar}

      <div
        style={tableFrameStyle}
        className={cn(
          "overflow-hidden",
          surface === "bordered" && "bg-card border",
          surface === "subtle" && "border-border/70 bg-muted/15 border",
          widthMode === "intrinsic" && "w-fit max-w-full",
          fitViewport && "xl:flex xl:min-h-0 xl:shrink xl:flex-col",
          surface !== "plain" &&
            (variant === "default" ? "rounded-lg" : "rounded-md")
        )}
      >
        <Table
          containerClassName={cn(
            widthMode === "intrinsic" && "w-fit max-w-full",
            renderMobileRow && tableVisibilityByBreakpoint[mobileBreakpoint],
            fitViewport && "xl:min-h-0 xl:shrink xl:overflow-auto"
          )}
          style={tableStyle}
          className={cn(
            "table-fixed border-collapse",
            tableUsesFillSizing ? "min-w-full" : "w-auto",
            variant === "embedded"
              ? operationalTextClassNames.embeddedTableBody
              : operationalTextClassNames.tableBody,
            tableClassName
          )}
        >
          <colgroup>
            {visibleLeafColumns.map((column) => {
              const columnMeta = resolvedColumnMetaById.get(column.id);
              const columnWidth = columnMeta?.minWidth ?? 120;
              const growWeight =
                columnMeta?.grow && totalGrowColumnWeight > 0
                  ? columnMeta.weight / totalGrowColumnWeight
                  : 0;
              const growWidth =
                columnMeta?.grow && totalGrowColumnWeight > 0
                  ? `max(${columnWidth}px, calc((100% - ${totalFixedColumnMinWidth}px) * ${growWeight}))`
                  : `${columnWidth}px`;

              return (
                <col
                  key={column.id}
                  style={{
                    width: growWidth,
                    minWidth: columnMeta?.minWidth,
                    maxWidth: columnMeta?.maxWidth,
                  }}
                />
              );
            })}
          </colgroup>
          <TableHeader
            className={variant === "embedded" ? "bg-muted/30" : "bg-muted/40"}
          >
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-border/70 border-b hover:bg-transparent"
              >
                {headerGroup.headers.map((header, headerIndex) => {
                  if (header.isPlaceholder) {
                    return null;
                  }

                  const canSort = header.column.getCanSort();
                  const sortingState = header.column.getIsSorted();
                  const columnMeta = resolvedColumnMetaById.get(
                    header.column.id
                  );
                  const accessibleColumnLabel = getAccessibleColumnLabel(
                    header.column.id
                  );

                  return (
                    <TableHead
                      key={header.id}
                      id={getColumnHeaderId(header.column.id)}
                      scope="col"
                      colSpan={header.colSpan}
                      className={cn(
                        operationalTextClassNames.tableHeader,
                        columnMeta?.align === "right" && "text-right",
                        columnMeta?.align === "center" && "text-center",
                        columnMeta?.align === "left" && "text-left",
                        fitViewport && "bg-muted sticky top-0 z-10",
                        cellPaddingClassName,
                        headerIndex > 0 && "border-border/40 border-l"
                      )}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          className={cn(
                            "hover:text-foreground flex min-w-0 items-center gap-1 whitespace-nowrap transition-colors",
                            columnMeta?.align === "right" && "ml-auto",
                            columnMeta?.align === "center" && "mx-auto"
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span
                            className={cn(
                              "min-w-0",
                              columnMeta?.truncate && "truncate"
                            )}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          {sortingState === "asc" ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : sortingState === "desc" ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : null}
                        </button>
                      ) : (
                        <>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {accessibleColumnLabel ? (
                            <span className="sr-only">
                              {accessibleColumnLabel}
                            </span>
                          ) : null}
                        </>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={visibleHeaders} className="px-3 py-6">
                  {emptyState ?? (
                    <EmptyState
                      title="No hay registros"
                      description="Ajusta los filtros o crea un nuevo registro."
                      className="min-h-[180px] border-none px-0 py-0"
                    />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <Fragment key={row.id}>
                  <TableRow
                    className={cn(
                      "border-border/60 border-b last:border-b-0",
                      row.getIsExpanded() ? "bg-muted/35" : "hover:bg-muted/20"
                    )}
                  >
                    {row.getVisibleCells().map((cell, cellIndex) => (
                      <TableCell
                        key={cell.id}
                        headers={getColumnHeaderId(cell.column.id)}
                        className={cn(
                          "min-w-0 overflow-hidden align-top",
                          cellPaddingClassName,
                          cellIndex > 0 && "border-border/40 border-l"
                        )}
                      >
                        <div
                          className={cn(
                            "min-w-0 overflow-hidden",
                            resolvedColumnMetaById.get(cell.column.id)
                              ?.truncate && "truncate",
                            resolvedColumnMetaById.get(cell.column.id)
                              ?.align === "right" && "text-right",
                            resolvedColumnMetaById.get(cell.column.id)
                              ?.align === "center" && "text-center"
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && renderExpandedRow ? (
                    <TableRow className="bg-muted/20 hover:bg-muted/20">
                      <TableCell
                        colSpan={visibleHeaders}
                        className={cn(
                          "border-border/60 border-b",
                          cellPaddingClassName
                        )}
                      >
                        <div className="min-w-0">{renderExpandedRow(row)}</div>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </Fragment>
              ))
            )}
          </TableBody>

          {hasColumnFooter ? (
            <TableFooter className="bg-muted/50">
              {table.getFooterGroups().map((footerGroup) => (
                <TableRow
                  key={footerGroup.id}
                  className="border-border/70 border-t hover:bg-transparent"
                >
                  {footerGroup.headers.map((header, headerIndex) => {
                    const columnMeta = resolvedColumnMetaById.get(
                      header.column.id
                    );

                    return (
                      <TableCell
                        key={header.id}
                        headers={getColumnHeaderId(header.column.id)}
                        className={cn(
                          "min-w-0 overflow-hidden align-middle font-medium",
                          columnMeta?.align === "right" && "text-right",
                          columnMeta?.align === "center" && "text-center",
                          columnMeta?.align === "left" && "text-left",
                          cellPaddingClassName,
                          headerIndex > 0 && "border-border/40 border-l"
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.footer,
                              header.getContext()
                            )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableFooter>
          ) : null}
        </Table>

        {renderMobileRow ? (
          <div
            className={cn(
              "space-y-2 p-2",
              mobileVisibilityByBreakpoint[mobileBreakpoint]
            )}
          >
            {mobileSummary ? <div>{mobileSummary}</div> : null}
            {rows.length === 0 ? (
              <div className="px-1 py-4">
                {emptyState ?? (
                  <EmptyState
                    title="No hay registros"
                    description="Ajusta los filtros o crea un nuevo registro."
                    className="min-h-[160px] border-none px-0 py-0"
                  />
                )}
              </div>
            ) : (
              rows.map((row) => (
                <Fragment key={row.id}>
                  {renderMobileRow(row)}
                  {row.getIsExpanded() && renderExpandedRow ? (
                    <div className="border-border/70 bg-muted/20 rounded-md border p-2">
                      {renderExpandedRow(row)}
                    </div>
                  ) : null}
                </Fragment>
              ))
            )}
          </div>
        ) : null}

        {showFooter ? (
          <div className="bg-card flex flex-col gap-2.5 border-t px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              {widthToggleControl}
              <div className="text-muted-foreground truncate text-xs">
                Mostrando {data.length}/{rowCount ?? data.length}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {onPaginationChange ? (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={pageSizeSelectId}
                    className="text-muted-foreground text-[11px] font-medium"
                  >
                    Filas
                  </label>
                  <select
                    id={pageSizeSelectId}
                    name="pageSize"
                    aria-label="Filas por página"
                    className="border-input bg-background h-8 rounded-md border px-2 text-[13px]"
                    value={resolvedPagination.pageSize}
                    onChange={(event) => {
                      onPaginationChange({
                        pageIndex: 0,
                        pageSize: Number(event.target.value),
                      });
                    }}
                  >
                    {pageSizeOptions.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-1">
                <DataTableFooterButton
                  label="Primera página"
                  disabled={
                    !onPaginationChange || resolvedPagination.pageIndex === 0
                  }
                  icon={<ChevronsLeft className="h-4 w-4" />}
                  onClick={() =>
                    onPaginationChange?.({
                      ...resolvedPagination,
                      pageIndex: 0,
                    })
                  }
                />
                <DataTableFooterButton
                  label="Página anterior"
                  disabled={
                    !onPaginationChange || resolvedPagination.pageIndex === 0
                  }
                  icon={<ChevronLeft className="h-4 w-4" />}
                  onClick={() =>
                    onPaginationChange?.({
                      ...resolvedPagination,
                      pageIndex: Math.max(0, resolvedPagination.pageIndex - 1),
                    })
                  }
                />
                <div className="text-muted-foreground min-w-[120px] text-center text-[11px] font-medium">
                  Página {resolvedPagination.pageIndex + 1} de {totalPages}
                </div>
                <DataTableFooterButton
                  label="Página siguiente"
                  disabled={
                    !onPaginationChange ||
                    resolvedPagination.pageIndex >= totalPages - 1
                  }
                  icon={<ChevronRight className="h-4 w-4" />}
                  onClick={() =>
                    onPaginationChange?.({
                      ...resolvedPagination,
                      pageIndex: Math.min(
                        totalPages - 1,
                        resolvedPagination.pageIndex + 1
                      ),
                    })
                  }
                />
                <DataTableFooterButton
                  label="Última página"
                  disabled={
                    !onPaginationChange ||
                    resolvedPagination.pageIndex >= totalPages - 1
                  }
                  icon={<ChevronsRight className="h-4 w-4" />}
                  onClick={() =>
                    onPaginationChange?.({
                      ...resolvedPagination,
                      pageIndex: Math.max(0, totalPages - 1),
                    })
                  }
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
