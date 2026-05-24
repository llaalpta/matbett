"use client";

import type { QualifyConditionEntity } from "@matbett/shared";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { operationalTextClassNames } from "@/components/ui/typography";
import { useBetsByQualifyCondition } from "@/hooks/api/useBets";
import { useDepositsByQualifyCondition } from "@/hooks/api/useDeposits";

type QualifyConditionTrackingPanelProps = {
  condition: QualifyConditionEntity;
  bookmakerAccountLabelById: Map<string, string>;
};

export function QualifyConditionTrackingPanel({
  condition,
  bookmakerAccountLabelById,
}: QualifyConditionTrackingPanelProps) {
  const betsQuery = useBetsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });
  const depositsQuery = useDepositsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });

  const bets = betsQuery.data?.data ?? [];
  const deposits = depositsQuery.data?.data ?? [];
  const isLoading = betsQuery.isLoading || depositsQuery.isLoading;

  if (condition.type === "DEPOSIT") {
    if (isLoading) {
      return (
        <div className="text-muted-foreground px-1 py-1 text-[13px]">
          Cargando depósitos...
        </div>
      );
    }

    if (deposits.length === 0) {
      return (
        <div className="text-muted-foreground px-1 py-1 text-[13px]">
          No hay depósitos registrados para esta condición.
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        <div className={operationalTextClassNames.microLabel}>
          Depósitos relacionados
        </div>
        <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
          <DepositTrackingTable deposits={deposits} />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        Cargando apuestas...
      </div>
    );
  }

  if (bets.length === 0) {
    return (
      <div className="text-muted-foreground px-1 py-1 text-[13px]">
        No hay apuestas registradas para esta condición.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className={operationalTextClassNames.microLabel}>
        Apuestas relacionadas
      </div>
      <div className="border-border/70 bg-background/80 overflow-hidden rounded-md border">
        <BetTrackingTable
          bets={bets}
          bookmakerAccountLabelById={bookmakerAccountLabelById}
        />
      </div>
    </div>
  );
}
