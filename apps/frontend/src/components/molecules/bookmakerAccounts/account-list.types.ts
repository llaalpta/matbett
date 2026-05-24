import type {
  BookmakerAccountEntity,
  BookmakerAccountListInput,
} from "@matbett/shared";

export type AccountFilters = {
  globalFilter: string;
  accountType: string | "ALL";
};

export const defaultAccountFilters: AccountFilters = {
  globalFilter: "",
  accountType: "ALL",
};

export function getAccountTotalBalance(account: BookmakerAccountEntity) {
  return account.realBalance + account.bonusBalance + account.freebetBalance;
}

export function getAccountStats(account: BookmakerAccountEntity) {
  return {
    promotionCount: account.stats?.promotionCount ?? 0,
    betBatchCount: account.stats?.betBatchCount ?? 0,
    betCount: account.stats?.betCount ?? 0,
    depositCount: account.stats?.depositCount ?? 0,
  };
}

export function buildAccountListInput(params: {
  pageIndex: number;
  pageSize: number;
  sorting: BookmakerAccountListInput["sorting"];
  filters: AccountFilters;
}): BookmakerAccountListInput {
  const { pageIndex, pageSize, sorting, filters } = params;

  return {
    pageIndex,
    pageSize,
    sorting,
    globalFilter: filters.globalFilter.trim() || undefined,
    columnFilters:
      filters.accountType === "ALL"
        ? undefined
        : [{ id: "accountType", value: filters.accountType }],
  };
}
