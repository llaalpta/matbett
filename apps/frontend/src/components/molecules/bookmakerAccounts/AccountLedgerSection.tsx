"use client";

import type { AccountLedgerEntry } from "@matbett/shared";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { DataTable } from "@/components/ui/data-table";
import { OperationalSection } from "@/components/ui/operational-section";
import { StatusBadge } from "@/components/ui/status-badge";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { useBookmakerAccountLedgerEntries } from "@/hooks/api/useBookmakerAccounts";
import {
  formatDate,
  formatSignedCurrencyAmount,
  formatTime,
  getSignedMetricToneClass,
} from "@/utils/formatters";

type AccountLedgerSectionProps = {
  accountId: string;
};

const walletLabels: Record<AccountLedgerEntry["wallet"], string> = {
  REAL: "Real",
  BONUS: "Bono",
  FREEBET: "Freebet",
};

const sourceLabels: Record<AccountLedgerEntry["sourceType"], string> = {
  OPENING: "Saldo inicial",
  DEPOSIT: "Depósito",
  BET_PLACEMENT: "Apuesta registrada",
  BET_SETTLEMENT: "Apuesta liquidada",
};

export function AccountLedgerSection({ accountId }: AccountLedgerSectionProps) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const ledgerQuery = useBookmakerAccountLedgerEntries({
    accountId,
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize,
  });
  const entries = ledgerQuery.data?.data ?? [];
  const meta = ledgerQuery.data?.meta;
  const columns = useMemo<Array<ColumnDef<AccountLedgerEntry>>>(
    () => [
      {
        id: "date",
        header: "Fecha",
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) => formatDate(row.original.occurredAt),
      },
      {
        id: "time",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) => formatTime(row.original.occurredAt),
      },
      {
        id: "wallet",
        header: "Wallet",
        meta: { table: dataTableColumnMeta("label", { minWidth: 96 }) },
        cell: ({ row }) => (
          <StatusBadge
            tone="neutral"
            label={walletLabels[row.original.wallet]}
          />
        ),
      },
      {
        id: "source",
        header: "Origen",
        meta: { table: dataTableColumnMeta("description", { weight: 1.2 }) },
        cell: ({ row }) => (
          <div className="min-w-0">
            <div
              className="truncate font-medium"
              title={sourceLabels[row.original.sourceType]}
            >
              {sourceLabels[row.original.sourceType]}
            </div>
            <div
              className="text-muted-foreground truncate text-[11px]"
              title={row.original.sourceId}
            >
              {row.original.sourceId}
            </div>
          </div>
        ),
      },
      {
        id: "amount",
        header: "Importe",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <TableMetricValue
            value={formatSignedCurrencyAmount(row.original.amount)}
            className={getSignedMetricToneClass(row.original.amount)}
          />
        ),
      },
    ],
    []
  );

  return (
    <OperationalSection
      title="Movimientos de saldo"
      description="Historial de movimientos que explican los saldos actuales de la cuenta."
    >
      {ledgerQuery.isError ? (
        <CenteredErrorState
          error={ledgerQuery.error}
          fallbackMessage="No se pudieron cargar los movimientos de saldo."
          onRetry={() => void ledgerQuery.refetch()}
          className="min-h-40 rounded-md border border-dashed px-4 py-5"
        />
      ) : (
        <DataTable
          columns={columns}
          data={entries}
          variant="embedded"
          surface="subtle"
          widthMode="intrinsic"
          pagination={pagination}
          onPaginationChange={setPagination}
          rowCount={meta?.rowCount ?? 0}
          pageCount={meta?.pageCount ?? 1}
          pageSizeOptions={[10, 20, 50]}
          isLoading={ledgerQuery.isLoading}
          renderMobileRow={(row) => (
            <AccountLedgerMobileCard
              key={row.original.id}
              entry={row.original}
            />
          )}
          emptyState={
            <div className="text-muted-foreground px-3 py-6 text-center text-sm">
              No hay movimientos registrados.
            </div>
          }
        />
      )}
    </OperationalSection>
  );
}

function AccountLedgerMobileCard({ entry }: { entry: AccountLedgerEntry }) {
  return (
    <div className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium">{sourceLabels[entry.sourceType]}</div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={entry.sourceId}
          >
            {entry.sourceId}
          </div>
        </div>
        <TableMetricValue
          value={formatSignedCurrencyAmount(entry.amount)}
          className={getSignedMetricToneClass(entry.amount)}
        />
      </div>

      <div className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1 text-[11px]">
        <div>
          <div className="text-muted-foreground">Fecha</div>
          <div className="tabular-nums">{formatDate(entry.occurredAt)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Hora</div>
          <div className="tabular-nums">{formatTime(entry.occurredAt)}</div>
        </div>
        <div>
          <div className="text-muted-foreground">Wallet</div>
          <div>{walletLabels[entry.wallet]}</div>
        </div>
      </div>
    </div>
  );
}
