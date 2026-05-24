"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import type { Row } from "@tanstack/react-table";

import { TableMetricValue } from "@/components/ui/table-metric-value";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";
import { formatCurrencyAmount, formatDate } from "@/utils/formatters";

import { getAccountStats, getAccountTotalBalance } from "./account-list.types";
import { AccountActions } from "./AccountActions";

type AccountMobileRowProps = {
  row: Row<BookmakerAccountEntity>;
  onDelete: (account: BookmakerAccountEntity) => void;
  isDeleting: boolean;
};

export function AccountMobileRow({
  row,
  onDelete,
  isDeleting,
}: AccountMobileRowProps) {
  const account = row.original;
  const accountLabel = formatBookmakerAccountLabel(account);
  const accountTypeLabel = getBookmakerAccountTypeLabel(account.accountType);
  const stats = getAccountStats(account);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium" title={accountLabel}>
            {accountLabel}
          </div>
          <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span>{accountTypeLabel}</span>
            <span>Actualizada {formatDate(account.updatedAt)}</span>
          </div>
        </div>
        <AccountActions
          account={account}
          onDelete={onDelete}
          isDeleting={isDeleting}
        />
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Saldo real</div>
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(account.realBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Bono</div>
          <div className="tabular-nums">
            {formatCurrencyAmount(account.bonusBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Freebet</div>
          <div className="tabular-nums">
            {formatCurrencyAmount(account.freebetBalance)}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Total</div>
          <TableMetricValue
            value={formatCurrencyAmount(getAccountTotalBalance(account))}
            className="min-w-0 text-left"
          />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-2 border-t pt-2 text-center text-[11px]">
        <div>
          <div className="font-medium tabular-nums">{stats.promotionCount}</div>
          <div className="text-muted-foreground">Promos</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.betBatchCount}</div>
          <div className="text-muted-foreground">Ops.</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.betCount}</div>
          <div className="text-muted-foreground">Apuestas</div>
        </div>
        <div>
          <div className="font-medium tabular-nums">{stats.depositCount}</div>
          <div className="text-muted-foreground">Depósitos</div>
        </div>
      </div>
    </article>
  );
}
