import { useMemo } from "react";

import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

export function useDepositAccountOptions() {
  const query = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });
  const accounts = useMemo(() => query.data?.data ?? [], [query.data?.data]);

  const options = useMemo(
    () =>
      accounts.map((account) => ({
        value: account.id,
        label: formatBookmakerAccountLabel(account),
      })),
    [accounts]
  );

  return {
    ...query,
    accounts,
    options,
    defaultBookmakerAccountId: accounts[0]?.id ?? "",
  };
}
