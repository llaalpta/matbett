"use client";

import type { DepositEntity } from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

type TrackingContextColumn = {
  header: string;
  render: (deposit: DepositEntity) => {
    primary: string;
    secondary?: string;
  };
};

function DepositTrackingMobileCard({
  deposit,
  contextColumn,
}: {
  deposit: DepositEntity;
  contextColumn?: TrackingContextColumn;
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
  contextColumn?: TrackingContextColumn;
}) {
  const columns = useMemo<Array<ColumnDef<DepositEntity>>>(
    () => [
      {
        id: "date",
        header: "Fecha",
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => formatDate(row.original.date),
      },
      {
        id: "time",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) => formatTime(row.original.date),
      },
      ...(contextColumn
        ? [
            {
              id: "context",
              header: contextColumn.header,
              meta: {
                table: dataTableColumnMeta("description", {
                  minWidth: 150,
                  weight: 1.2,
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
            } satisfies ColumnDef<DepositEntity>,
          ]
        : []),
      {
        id: "code",
        header: "Código",
        meta: { table: dataTableColumnMeta("identity", { minWidth: 140 }) },
        cell: ({ row }) => (
          <div
            className="min-w-0 truncate"
            title={row.original.code ?? "Sin código"}
          >
            {row.original.code ?? "Sin código"}
          </div>
        ),
      },
      {
        id: "account",
        header: "Cuenta",
        meta: { table: dataTableColumnMeta("description", { weight: 1.4 }) },
        cell: ({ row }) => {
          const label = formatBookmakerAccountLabel(row.original);

          return (
            <div className="min-w-0 truncate" title={label}>
              {label}
            </div>
          );
        },
      },
      {
        id: "amount",
        header: "Importe",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => formatCurrencyAmount(row.original.amount),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions", { actionSlots: 1 }) },
        cell: ({ row }) => (
          <Link href={`/deposits/${row.original.id}`}>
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
        ),
      },
    ],
    [contextColumn]
  );

  return (
    <DataTable
      columns={columns}
      data={deposits}
      variant="embedded"
      surface="plain"
      showFooter={false}
      renderMobileRow={(row) => (
        <DepositTrackingMobileCard
          key={row.original.id}
          deposit={row.original}
          contextColumn={contextColumn}
        />
      )}
      emptyState={
        <div className="text-muted-foreground px-3 py-6 text-center text-sm">
          No hay depósitos registrados.
        </div>
      }
    />
  );
}
