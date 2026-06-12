"use client";

import type { QualifyConditionEntity } from "@matbett/shared";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { EmbeddedTableSection } from "@/components/ui/embedded-table-section";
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
      <EmbeddedTableSection title="Depósitos relacionados">
        <DepositTrackingTable deposits={deposits} />
      </EmbeddedTableSection>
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
    <EmbeddedTableSection title="Apuestas relacionadas">
      <BetTrackingTable
        bets={bets}
        bookmakerAccountLabelById={bookmakerAccountLabelById}
      />
    </EmbeddedTableSection>
  );
}
