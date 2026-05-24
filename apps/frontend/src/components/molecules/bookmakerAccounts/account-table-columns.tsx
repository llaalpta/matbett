"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import {
  compactTableCellClassName,
  dataTableColumnMeta,
} from "@/components/ui/table-cell-layout";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

import { getAccountStats, getAccountTotalBalance } from "./account-list.types";
import { AccountActions } from "./AccountActions";

type UseAccountTableColumnsParams = {
  onDelete: (account: BookmakerAccountEntity) => void;
  isDeleting: boolean;
};

function NumericCell({ value }: { value: string | number }) {
  return <TableMetricValue value={value} />;
}

export function useAccountTableColumns({
  onDelete,
  isDeleting,
}: UseAccountTableColumnsParams) {
  return useMemo<Array<ColumnDef<BookmakerAccountEntity>>>(
    () => [
      {
        accessorKey: "bookmaker",
        header: "Casa / cuenta",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("identity", { minWidth: 190 }) },
        cell: ({ row }) => {
          const accountLabel = formatBookmakerAccountLabel(row.original);

          return (
            <div className="min-w-0">
              <div className="truncate font-medium" title={accountLabel}>
                {row.original.bookmaker}
              </div>
              <div
                className="text-muted-foreground truncate text-[11px]"
                title={row.original.accountIdentifier}
              >
                {row.original.accountIdentifier}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "accountType",
        header: "Tipo",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <Badge variant="outline">
            {getBookmakerAccountTypeLabel(row.original.accountType)}
          </Badge>
        ),
      },
      {
        accessorKey: "realBalance",
        header: "Saldo real",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell value={formatCurrencyAmount(row.original.realBalance)} />
        ),
      },
      {
        accessorKey: "bonusBalance",
        header: "Saldo bono",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(row.original.bonusBalance)}
          />
        ),
      },
      {
        accessorKey: "freebetBalance",
        header: "Saldo freebet",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(row.original.freebetBalance)}
          />
        ),
      },
      {
        id: "totalBalance",
        header: "Total",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <NumericCell
            value={formatCurrencyAmount(getAccountTotalBalance(row.original))}
          />
        ),
      },
      {
        id: "promotionCount",
        header: "Promos",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <NumericCell value={getAccountStats(row.original).promotionCount} />
        ),
      },
      {
        id: "betBatchCount",
        header: "Operaciones",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count", { minWidth: 96 }) },
        cell: ({ row }) => (
          <NumericCell value={getAccountStats(row.original).betBatchCount} />
        ),
      },
      {
        id: "betCount",
        header: "Apuestas",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <NumericCell value={getAccountStats(row.original).betCount} />
        ),
      },
      {
        id: "depositCount",
        header: "Depósitos",
        enableSorting: false,
        meta: { table: dataTableColumnMeta("count") },
        cell: ({ row }) => (
          <NumericCell value={getAccountStats(row.original).depositCount} />
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Actualizada",
        enableSorting: true,
        meta: { table: dataTableColumnMeta("date", { minWidth: 112 }) },
        cell: ({ row }) => (
          <div className={compactTableCellClassName("date", "text-xs")}>
            <div>{formatDate(row.original.updatedAt)}</div>
            <div className="text-muted-foreground">
              {formatTime(row.original.updatedAt)}
            </div>
          </div>
        ),
      },
      {
        id: "actions",
        header: "",
        meta: { table: dataTableColumnMeta("actions") },
        cell: ({ row }) => (
          <AccountActions
            account={row.original}
            onDelete={onDelete}
            isDeleting={isDeleting}
          />
        ),
      },
    ],
    [isDeleting, onDelete]
  );
}
