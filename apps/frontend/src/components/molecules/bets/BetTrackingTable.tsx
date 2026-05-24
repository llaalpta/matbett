"use client";

import type { BetListItem } from "@matbett/shared";
import { betStatusOptions, getLabel } from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import {
  getBetBalanceTone,
  getBetEventSummary,
  getBetSelectionSummary,
} from "@/utils/bets";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedNumber,
  formatSignedCurrencyAmount,
  formatTime,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import { BetMetricValue } from "./BetMetricValue";

type TrackingContextColumn = {
  header: string;
  render: (bet: BetListItem) => {
    primary: string;
    secondary?: string;
  };
};

function getAccountLabel(
  bet: BetListItem,
  bookmakerAccountLabelById?: Map<string, string>
) {
  return (
    bookmakerAccountLabelById?.get(bet.bookmakerAccountId) ??
    bet.bookmakerAccountId
  );
}

function BetTrackingMobileCard({
  bet,
  bookmakerAccountLabelById,
  contextColumn,
}: {
  bet: BetListItem;
  bookmakerAccountLabelById?: Map<string, string>;
  contextColumn?: TrackingContextColumn;
}) {
  const contextSummary = contextColumn?.render(bet);

  return (
    <div className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className="truncate font-medium"
            title={`${getBetSelectionSummary(bet)} · ${getBetEventSummary(bet)}`}
          >
            {getBetSelectionSummary(bet)} · {getBetEventSummary(bet)}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={getAccountLabel(bet, bookmakerAccountLabelById)}
          >
            {getAccountLabel(bet, bookmakerAccountLabelById)}
          </div>
        </div>
        <Link href={`/bets/batches/${bet.batchId}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Ver operación"
            aria-label="Ver operación"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Fecha</div>
          <div className="tabular-nums">{formatDate(bet.placedAt)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Hora</div>
          <div className="tabular-nums">{formatTime(bet.placedAt)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Stake</div>
          <BetMetricValue
            value={formatCurrencyAmount(bet.stake)}
            className="text-left"
            compact={false}
          />
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <BetMetricValue
            value={
              bet.balance === null || bet.balance === undefined
                ? "-"
                : formatSignedCurrencyAmount(bet.balance)
            }
            className="text-left"
            tone={getBetBalanceTone(bet.balance)}
            compact={false}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={bet.status}
          label={getCompactStatusLabel(
            bet.status,
            getLabel(betStatusOptions, bet.status)
          )}
          title={getLabel(betStatusOptions, bet.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          Cuota {formatFixedNumber(bet.odds)}
        </span>
        {contextSummary ? (
          <span className="text-muted-foreground truncate text-[11px]">
            {contextSummary.primary}
            {contextSummary.secondary ? ` · ${contextSummary.secondary}` : ""}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function BetTrackingTable({
  bets,
  bookmakerAccountLabelById,
  contextColumn,
}: {
  bets: BetListItem[];
  bookmakerAccountLabelById?: Map<string, string>;
  contextColumn?: TrackingContextColumn;
}) {
  const columns = useMemo<Array<ColumnDef<BetListItem>>>(
    () => [
      {
        id: "date",
        header: "Fecha",
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => formatDate(row.original.placedAt),
      },
      {
        id: "time",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) => formatTime(row.original.placedAt),
      },
      {
        id: "bet",
        header: "Apuesta",
        meta: { table: dataTableColumnMeta("description", { weight: 1.8 }) },
        cell: ({ row }) => {
          const summary = `${getBetSelectionSummary(row.original)} · ${getBetEventSummary(row.original)}`;

          return (
            <div className="min-w-0 truncate font-medium" title={summary}>
              {summary}
            </div>
          );
        },
      },
      ...(contextColumn
        ? [
            {
              id: "context",
              header: contextColumn.header,
              meta: {
                table: dataTableColumnMeta("description", {
                  minWidth: 150,
                  weight: 1.1,
                }),
              },
              cell: ({ row }) => {
                const contextSummary = contextColumn.render(row.original);

                return (
                  <div className="min-w-0">
                    <div
                      className="truncate font-medium"
                      title={contextSummary.primary}
                    >
                      {contextSummary.primary}
                    </div>
                    {contextSummary.secondary ? (
                      <div
                        className="text-muted-foreground truncate text-[11px]"
                        title={contextSummary.secondary}
                      >
                        {contextSummary.secondary}
                      </div>
                    ) : null}
                  </div>
                );
              },
            } satisfies ColumnDef<BetListItem>,
          ]
        : []),
      {
        id: "account",
        header: "Cuenta",
        meta: { table: dataTableColumnMeta("description", { weight: 1.3 }) },
        cell: ({ row }) => {
          const label = getAccountLabel(
            row.original,
            bookmakerAccountLabelById
          );

          return (
            <div className="min-w-0 truncate" title={label}>
              {label}
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Estado",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            label={getCompactStatusLabel(
              row.original.status,
              getLabel(betStatusOptions, row.original.status)
            )}
            title={getLabel(betStatusOptions, row.original.status)}
          />
        ),
      },
      {
        id: "stake",
        header: "Stake",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatCurrencyAmount(row.original.stake)}
            compact={false}
          />
        ),
      },
      {
        id: "odds",
        header: "Cuota",
        meta: { table: dataTableColumnMeta("odds") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatFixedNumber(row.original.odds)}
            compact={false}
          />
        ),
      },
      {
        id: "balance",
        header: "Balance",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={
              row.original.balance === null ||
              row.original.balance === undefined
                ? "-"
                : formatSignedCurrencyAmount(row.original.balance)
            }
            tone={getBetBalanceTone(row.original.balance)}
            compact={false}
          />
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <Link href={`/bets/batches/${row.original.batchId}`}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Ver operación"
              aria-label="Ver operación"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        ),
      },
    ],
    [bookmakerAccountLabelById, contextColumn]
  );

  return (
    <DataTable
      columns={columns}
      data={bets}
      variant="embedded"
      surface="plain"
      showFooter={false}
      renderMobileRow={(row) => (
        <BetTrackingMobileCard
          key={row.original.id}
          bet={row.original}
          bookmakerAccountLabelById={bookmakerAccountLabelById}
          contextColumn={contextColumn}
        />
      )}
      emptyState={
        <div className="text-muted-foreground px-3 py-6 text-center text-sm">
          No hay apuestas registradas.
        </div>
      }
    />
  );
}
