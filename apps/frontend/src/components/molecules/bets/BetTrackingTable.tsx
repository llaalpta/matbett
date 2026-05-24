"use client";

import type { BetListItem } from "@matbett/shared";
import { betStatusOptions, getLabel } from "@matbett/shared";
import { Eye } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { compactTableCellClassName } from "@/components/ui/table-cell-layout";
import { cn } from "@/lib/utils";
import {
  getBetBalanceTone,
  getBetEventSummary,
  getBetSelectionSummary,
} from "@/utils/bets";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedNumber,
  formatTime,
  formatSignedCurrencyAmount,
} from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import { BetMetricValue } from "./BetMetricValue";

function getAccountLabel(
  bet: BetListItem,
  bookmakerAccountLabelById?: Map<string, string>
) {
  return (
    bookmakerAccountLabelById?.get(bet.bookmakerAccountId) ??
    bet.bookmakerAccountId
  );
}

const headerClassName =
  "text-muted-foreground h-auto border-l border-border/30 px-2 py-1 text-left text-[11px] font-medium tracking-[0.03em] first:border-l-0";
const cellClassName =
  "border-l border-border/30 px-2 py-1 align-top first:border-l-0";

function BetTrackingMobileCard({
  bet,
  bookmakerAccountLabelById,
  contextColumn,
}: {
  bet: BetListItem;
  bookmakerAccountLabelById?: Map<string, string>;
  contextColumn?: {
    header: string;
    render: (bet: BetListItem) => {
      primary: string;
      secondary?: string;
    };
  };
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
  contextColumn?: {
    header: string;
    render: (bet: BetListItem) => {
      primary: string;
      secondary?: string;
    };
  };
}) {
  return (
    <>
      <div className="space-y-2 xl:hidden">
        {bets.map((bet) => (
          <BetTrackingMobileCard
            key={bet.id}
            bet={bet}
            bookmakerAccountLabelById={bookmakerAccountLabelById}
            contextColumn={contextColumn}
          />
        ))}
      </div>

      <Table
        containerClassName="hidden xl:block"
        className="min-w-full table-fixed text-xs"
      >
        <colgroup>
          <col className="w-[96px]" />
          <col className="w-[80px]" />
          <col />
          {contextColumn ? <col className="w-[18%]" /> : null}
          <col className="w-[20%]" />
          <col className="w-[112px]" />
          <col className="w-[96px]" />
          <col className="w-[72px]" />
          <col className="w-[96px]" />
          <col className="w-[48px]" />
        </colgroup>
        <TableHeader className="bg-muted/25">
          <TableRow className="border-b hover:bg-transparent">
            <TableHead className={headerClassName}>Fecha</TableHead>
            <TableHead className={headerClassName}>Hora</TableHead>
            <TableHead className={headerClassName}>Apuesta</TableHead>
            {contextColumn ? (
              <TableHead className={headerClassName}>
                {contextColumn.header}
              </TableHead>
            ) : null}
            <TableHead className={headerClassName}>Cuenta</TableHead>
            <TableHead className={headerClassName}>Estado</TableHead>
            <TableHead className={cn(headerClassName, "text-right")}>
              Stake
            </TableHead>
            <TableHead className={cn(headerClassName, "text-right")}>
              Cuota
            </TableHead>
            <TableHead className={cn(headerClassName, "text-right")}>
              Balance
            </TableHead>
            <TableHead className={headerClassName} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {bets.map((bet) => {
            const contextSummary = contextColumn?.render(bet);

            return (
              <TableRow
                key={bet.id}
                className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
              >
                <TableCell className={cellClassName}>
                  <div className={compactTableCellClassName("date")}>
                    {formatDate(bet.placedAt)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <div className={compactTableCellClassName("time")}>
                    {formatTime(bet.placedAt)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <div
                    className="min-w-0 truncate"
                    title={`${getBetSelectionSummary(bet)} · ${getBetEventSummary(bet)}`}
                  >
                    {getBetSelectionSummary(bet)} · {getBetEventSummary(bet)}
                  </div>
                </TableCell>
                {contextSummary ? (
                  <TableCell className={cellClassName}>
                    <div className="min-w-0">
                      <div className="truncate" title={contextSummary.primary}>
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
                  </TableCell>
                ) : null}
                <TableCell className={cn(cellClassName, "font-normal")}>
                  <div
                    className="min-w-0 truncate"
                    title={getAccountLabel(bet, bookmakerAccountLabelById)}
                  >
                    {getAccountLabel(bet, bookmakerAccountLabelById)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <StatusBadge
                    status={bet.status}
                    label={getCompactStatusLabel(
                      bet.status,
                      getLabel(betStatusOptions, bet.status)
                    )}
                    title={getLabel(betStatusOptions, bet.status)}
                  />
                </TableCell>
                <TableCell className={cellClassName}>
                  <BetMetricValue
                    value={formatCurrencyAmount(bet.stake)}
                    className={compactTableCellClassName("money")}
                    compact={false}
                  />
                </TableCell>
                <TableCell className={cellClassName}>
                  <BetMetricValue
                    value={formatFixedNumber(bet.odds)}
                    className={compactTableCellClassName("odds")}
                    compact={false}
                  />
                </TableCell>
                <TableCell className={cellClassName}>
                  <BetMetricValue
                    value={
                      bet.balance === null || bet.balance === undefined
                        ? "-"
                        : formatSignedCurrencyAmount(bet.balance)
                    }
                    className={compactTableCellClassName("money")}
                    tone={getBetBalanceTone(bet.balance)}
                    compact={false}
                  />
                </TableCell>
                <TableCell className={cellClassName}>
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
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
}
