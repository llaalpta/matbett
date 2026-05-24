"use client";

import type { DepositEntity } from "@matbett/shared";
import { Eye } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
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
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

const headerClassName =
  "text-muted-foreground h-auto border-l border-border/30 px-2 py-1 text-left text-[11px] font-medium tracking-[0.03em] first:border-l-0";
const cellClassName =
  "border-l border-border/30 px-2 py-1 align-top first:border-l-0";

function DepositTrackingMobileCard({
  deposit,
  contextColumn,
}: {
  deposit: DepositEntity;
  contextColumn?: {
    header: string;
    render: (deposit: DepositEntity) => {
      primary: string;
      secondary?: string;
    };
  };
}) {
  const contextSummary = contextColumn?.render(deposit);

  return (
    <div className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(deposit.amount)}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={formatBookmakerAccountLabel(deposit)}
          >
            {formatBookmakerAccountLabel(deposit)}
          </div>
        </div>
        <Link href={`/deposits/${deposit.id}`}>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            title="Abrir depósito"
            aria-label="Abrir depósito"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Fecha</div>
          <div className="tabular-nums">{formatDate(deposit.date)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Hora</div>
          <div className="tabular-nums">{formatTime(deposit.date)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Código</div>
          <div className="truncate" title={deposit.code ?? "Sin código"}>
            {deposit.code ?? "Sin código"}
          </div>
        </div>
        {contextSummary ? (
          <div>
            <div className="text-muted-foreground">{contextColumn?.header}</div>
            <div className="truncate" title={contextSummary.primary}>
              {contextSummary.primary}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function DepositTrackingTable({
  deposits,
  contextColumn,
}: {
  deposits: DepositEntity[];
  contextColumn?: {
    header: string;
    render: (deposit: DepositEntity) => {
      primary: string;
      secondary?: string;
    };
  };
}) {
  return (
    <>
      <div className="space-y-2 xl:hidden">
        {deposits.map((deposit) => (
          <DepositTrackingMobileCard
            key={deposit.id}
            deposit={deposit}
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
          {contextColumn ? <col /> : null}
          <col className="w-[140px]" />
          <col className="w-[22%]" />
          <col className="w-[96px]" />
          <col className="w-[48px]" />
        </colgroup>
        <TableHeader className="bg-muted/25">
          <TableRow className="border-b hover:bg-transparent">
            <TableHead className={headerClassName}>Fecha</TableHead>
            <TableHead className={headerClassName}>Hora</TableHead>
            {contextColumn ? (
              <TableHead className={headerClassName}>
                {contextColumn.header}
              </TableHead>
            ) : null}
            <TableHead className={headerClassName}>Código</TableHead>
            <TableHead className={headerClassName}>Cuenta</TableHead>
            <TableHead className={cn(headerClassName, "text-right")}>
              Importe
            </TableHead>
            <TableHead className={headerClassName} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {deposits.map((deposit) => {
            const contextSummary = contextColumn?.render(deposit);

            return (
              <TableRow
                key={deposit.id}
                className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
              >
                <TableCell className={cellClassName}>
                  <div className={compactTableCellClassName("date")}>
                    {formatDate(deposit.date)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <div className={compactTableCellClassName("time")}>
                    {formatTime(deposit.date)}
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
                <TableCell className={cellClassName}>
                  <div
                    className="min-w-0 truncate"
                    title={deposit.code ?? "Sin código"}
                  >
                    {deposit.code ?? "Sin código"}
                  </div>
                </TableCell>
                <TableCell className={cn(cellClassName, "font-normal")}>
                  <div
                    className="min-w-0 truncate"
                    title={formatBookmakerAccountLabel(deposit)}
                  >
                    {formatBookmakerAccountLabel(deposit)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <div className={compactTableCellClassName("money")}>
                    {formatCurrencyAmount(deposit.amount)}
                  </div>
                </TableCell>
                <TableCell className={cellClassName}>
                  <Link href={`/deposits/${deposit.id}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      title="Abrir depósito"
                      aria-label="Abrir depósito"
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
