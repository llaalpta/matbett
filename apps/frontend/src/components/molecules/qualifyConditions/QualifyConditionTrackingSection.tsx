"use client";

import type { QualifyConditionEntity } from "@matbett/shared";
import Link from "next/link";
import { useState } from "react";

import { BetTrackingTable } from "@/components/molecules/bets/BetTrackingTable";
import { DepositModal } from "@/components/molecules/DepositModal";
import { DepositTrackingTable } from "@/components/molecules/deposits/DepositTrackingTable";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { RelatedEntityEmptyState } from "@/components/ui/related-entity-empty-state";
import { operationalTextClassNames } from "@/components/ui/typography";
import { useBetsByQualifyCondition } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useDepositsByQualifyCondition } from "@/hooks/api/useDeposits";
import type { RewardDepositQualifyConditionFormData } from "@/types/ui";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

import type { PromotionActionData } from "./qualify-condition-table.types";

type QualifyConditionTrackingSectionProps = {
  condition: QualifyConditionEntity;
  canLaunchBetEntry?: boolean;
  betEntryHref?: string;
  canLaunchDepositEntry?: boolean;
  depositEntryDisabledReason?: string;
  promotionData?: PromotionActionData;
};

export function QualifyConditionTrackingSection({
  condition,
  canLaunchBetEntry = false,
  betEntryHref,
  canLaunchDepositEntry = false,
  depositEntryDisabledReason,
  promotionData,
}: QualifyConditionTrackingSectionProps) {
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const betsQuery = useBetsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });
  const depositsQuery = useDepositsByQualifyCondition(condition.id, {
    pageIndex: 0,
    pageSize: 50,
  });
  const bookmakerAccountsQuery = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });

  const bookmakerAccountLabelById = new Map(
    (bookmakerAccountsQuery.data?.data ?? []).map((account) => [
      account.id,
      formatBookmakerAccountLabel(account),
    ])
  );
  const bets = betsQuery.data?.data ?? [];
  const deposits = depositsQuery.data?.data ?? [];
  const isLoading =
    betsQuery.isLoading ||
    depositsQuery.isLoading ||
    bookmakerAccountsQuery.isLoading;
  const title =
    condition.type === "DEPOSIT"
      ? "Depósitos relacionados"
      : "Apuestas relacionadas";
  const primaryReward = condition.linkedRewards[0];
  const hasDepositTracking =
    condition.type === "DEPOSIT" &&
    condition.trackingStats.depositParticipations > 0;
  const depositAlreadyRegisteredReason =
    "Esta condición de calificación ya tiene un depósito registrado. Edita o elimina ese depósito para registrar otro.";
  const canOpenDepositModal =
    condition.type === "DEPOSIT" &&
    canLaunchDepositEntry &&
    !hasDepositTracking &&
    Boolean(primaryReward?.id) &&
    Boolean(promotionData?.id) &&
    Boolean(promotionData?.bookmakerAccountId);
  const depositDisabledReason = hasDepositTracking
    ? depositAlreadyRegisteredReason
    : !primaryReward
      ? "No hay una recompensa asociada para registrar el depósito."
      : !promotionData?.bookmakerAccountId
        ? "No hay una cuenta asociada a la promoción."
        : depositEntryDisabledReason;
  const depositConditionForModal:
    | RewardDepositQualifyConditionFormData
    | undefined =
    condition.type === "DEPOSIT"
      ? {
          id: condition.id,
          description: condition.description,
          status: condition.status,
          statusDate: condition.statusDate,
          timeframe: condition.timeframe,
          type: condition.type,
          conditions: condition.conditions,
        }
      : undefined;
  const depositContext =
    canOpenDepositModal && primaryReward && promotionData?.bookmakerAccountId
      ? {
          promotionId: condition.promotionId,
          phaseId: primaryReward.phaseId,
          rewardId: primaryReward.id,
          qualifyConditionId: condition.id,
          bookmakerAccountId: promotionData.bookmakerAccountId,
        }
      : undefined;
  const depositAction = (
    <Button
      type="button"
      size="sm"
      disabled={!canOpenDepositModal}
      title={!canOpenDepositModal ? depositDisabledReason : undefined}
      onClick={() => setIsDepositModalOpen(true)}
    >
      Registrar depósito
    </Button>
  );
  const betAction =
    canLaunchBetEntry && betEntryHref ? (
      <Link href={betEntryHref}>
        <Button type="button" size="sm">
          Registrar apuesta
        </Button>
      </Link>
    ) : (
      <Button type="button" size="sm" disabled>
        Registrar apuesta
      </Button>
    );
  const action = condition.type === "DEPOSIT" ? depositAction : betAction;
  const hasTrackingRecords =
    condition.type === "DEPOSIT" ? deposits.length > 0 : bets.length > 0;
  const trackingContent =
    condition.type === "DEPOSIT" ? (
      deposits.length > 0 ? (
        <DepositTrackingTable deposits={deposits} />
      ) : (
        <RelatedEntityEmptyState
          title="Sin depósitos registrados"
          description="Registra el depósito cuando completes esta condición de calificación."
          action={action}
          className="min-h-[120px]"
        />
      )
    ) : bets.length > 0 ? (
      <BetTrackingTable
        bets={bets}
        bookmakerAccountLabelById={bookmakerAccountLabelById}
      />
    ) : (
      <RelatedEntityEmptyState
        title="Sin apuestas registradas"
        description="Registra la apuesta cuando completes esta condición de calificación."
        action={action}
        className="min-h-[120px]"
      />
    );

  return (
    <>
      {isLoading ? (
        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className={operationalTextClassNames.sectionTitle}>
                {title}
              </h2>
              <p className={operationalTextClassNames.sectionDescription}>
                Tracking registrado manualmente para esta condición de
                calificación.
              </p>
            </div>
          </div>
          <LoadingState label="Cargando tracking..." />
        </section>
      ) : hasTrackingRecords ? (
        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className={operationalTextClassNames.sectionTitle}>
                {title}
              </h2>
              <p className={operationalTextClassNames.sectionDescription}>
                Tracking registrado manualmente para esta condición de
                calificación.
              </p>
            </div>
            {action}
          </div>
          {trackingContent}
        </section>
      ) : (
        <section>{trackingContent}</section>
      )}
      {condition.type === "DEPOSIT" && canOpenDepositModal ? (
        <DepositModal
          isOpen={isDepositModalOpen}
          onClose={() => {
            setIsDepositModalOpen(false);
          }}
          context={depositContext}
          qualifyCondition={depositConditionForModal}
        />
      ) : null}
    </>
  );
}
