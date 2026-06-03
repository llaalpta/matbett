"use client";

import {
  getQualifyConditionLifecyclePolicy,
  type Deposit,
} from "@matbett/shared";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";

import {
  CenteredErrorState,
  EntityLifecycleSummary,
} from "@/components/feedback";
import { DepositForm } from "@/components/molecules/DepositForm";
import { Button } from "@/components/ui/button";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useDeleteDeposit,
  useDeposit,
  useUpdateDeposit,
} from "@/hooks/api/useDeposits";
import { useQualifyCondition } from "@/hooks/api/useQualifyConditions";
import { useDepositAccountOptions } from "@/hooks/domain/deposits/useDepositAccountOptions";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";
import { getDepositPromotionSummary } from "@/utils/deposits";
import {
  formatCurrencyAmount,
  formatDate,
  formatTime,
} from "@/utils/formatters";

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-muted-foreground text-[11px] font-medium tracking-[0.06em] uppercase">
        {label}
      </div>
      <div className="mt-1 truncate text-sm" title={value}>
        {value}
      </div>
    </div>
  );
}

export default function DepositDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const depositId = params.id;
  const { data: deposit, isLoading, error, refetch } = useDeposit(depositId);
  const updateDeposit = useUpdateDeposit();
  const deleteDeposit = useDeleteDeposit();
  const {
    options: bookmakerAccountOptions,
    isLoading: isLoadingAccounts,
    error: bookmakerAccountsError,
    refetch: refetchBookmakerAccounts,
  } = useDepositAccountOptions();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const qualifyTrackingParticipation = deposit?.participations.find(
    (participation) => participation.role === "QUALIFY_TRACKING"
  );
  const { data: qualifyCondition, isLoading: isLoadingQualifyCondition } =
    useQualifyCondition(qualifyTrackingParticipation?.qualifyConditionId);
  const contextualDepositLock = useMemo(() => {
    if (!qualifyCondition) {
      return null;
    }

    const lifecycle = getQualifyConditionLifecyclePolicy({
      isPersisted: true,
      conditionType: qualifyCondition.type,
      conditionStatus: qualifyCondition.status,
      parents: qualifyCondition.linkedRewards.map((reward) => ({
        rewardStatus: reward.status,
        phaseStatus: reward.phaseStatus,
        promotionStatus: reward.promotionStatus,
      })),
    });

    if (lifecycle.depositEntry.enabled) {
      return null;
    }

    return {
      code: "contextual_deposit_tracking_locked",
      label: "Tracking bloqueado",
      message:
        lifecycle.depositEntry.reasons
          .map((reason) => reason.message)
          .join(" ") ||
        "No se puede modificar este depósito porque el tracking contextual está bloqueado.",
      affectedAreas: ["Depósito", "Tracking de calificación"],
    };
  }, [qualifyCondition]);
  const isContextualDepositChecking =
    Boolean(qualifyTrackingParticipation) && isLoadingQualifyCondition;
  const isDepositReadOnly =
    Boolean(contextualDepositLock) || isContextualDepositChecking;
  const readOnlyReason = isContextualDepositChecking
    ? "Comprobando las reglas de tracking contextual antes de permitir cambios."
    : contextualDepositLock?.message;

  if (isLoading) {
    return <LoadingState label="Cargando depósito..." />;
  }

  if (error || bookmakerAccountsError || !deposit) {
    return (
      <CenteredErrorState
        error={error ?? bookmakerAccountsError}
        fallbackMessage={
          bookmakerAccountsError
            ? "No se pudieron cargar las cuentas necesarias para editar el depósito."
            : "Depósito no encontrado."
        }
        onRetry={() => {
          void refetch();
          if (bookmakerAccountsError) {
            void refetchBookmakerAccounts();
          }
        }}
        backHref="/deposits"
        backLabel="Volver a depósitos"
      />
    );
  }

  const participation = deposit.participations[0];
  const promotionSummary = getDepositPromotionSummary(deposit);
  const accountLabel = formatBookmakerAccountLabel(deposit);
  const accountTypeLabel = deposit.bookmakerAccountType
    ? getBookmakerAccountTypeLabel(deposit.bookmakerAccountType)
    : "Sin tipo";

  const handleSubmit = async (data: Deposit) => {
    if (isDepositReadOnly) {
      return;
    }

    clearApiError();

    try {
      await updateDeposit.mutateAsync({
        id: depositId,
        data: {
          bookmakerAccountId: data.bookmakerAccountId,
          amount: data.amount,
          date: data.date,
          code: data.code,
        },
      });
      notifySuccess("Depósito actualizado.");
    } catch (submitError) {
      setApiError(submitError, "No se pudo actualizar el depósito.");
    }
  };

  const handleDelete = async () => {
    if (isDepositReadOnly) {
      return;
    }

    clearApiError();

    try {
      await deleteDeposit.mutateAsync({ id: depositId });
      notifySuccess("Depósito eliminado.");
      router.push("/deposits");
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar el depósito.");
    }
  };

  return (
    <PageContent variant="form" reserveActionBar>
      <PageHeader
        eyebrow="Depósitos"
        title={`Depósito ${formatCurrencyAmount(deposit.amount)}`}
        description="Edita los datos operativos del depósito y revisa el contexto promocional asociado."
        actions={
          <DetailDeleteAction
            label="Eliminar depósito"
            dialogTitle="Eliminar depósito"
            dialogDescription="Se eliminará el depósito y se recalcularán los saldos y tracking asociados. Esta acción no se puede deshacer."
            confirmText="Eliminar depósito"
            isPending={deleteDeposit.isPending}
            disabledReason={isDepositReadOnly ? readOnlyReason : undefined}
            onConfirm={() => {
              void handleDelete();
            }}
          />
        }
        meta={
          <>
            <span>{formatDate(deposit.date)}</span>
            <span>{formatTime(deposit.date)}</span>
            <span>{accountLabel}</span>
          </>
        }
      />

      <FormSectionCard
        title="Contexto asociado"
        description="Cuenta, fecha operativa y relación promocional del depósito."
        action={
          participation?.promotionId ? (
            <Link href={`/promotions/${participation.promotionId}`}>
              <Button type="button" variant="outline" size="sm">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver promoción
              </Button>
            </Link>
          ) : null
        }
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <DetailItem label="Cuenta" value={accountLabel} />
          <DetailItem label="Tipo de cuenta" value={accountTypeLabel} />
          <DetailItem label="Código" value={deposit.code ?? "Sin código"} />
          <DetailItem label="Promoción" value={promotionSummary.primary} />
        </div>
      </FormSectionCard>

      <EntityLifecycleSummary
        locks={contextualDepositLock ? [contextualDepositLock] : undefined}
      />

      <DepositForm
        initialData={deposit}
        onSubmit={handleSubmit}
        isLoading={updateDeposit.isPending}
        bookmakerAccountOptions={bookmakerAccountOptions}
        isLoadingBookmakerAccounts={isLoadingAccounts}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        actionsVariant="fixed"
        submitLabel="Guardar depósito"
        onDiscard={() => router.push("/deposits")}
        showBackButton
        backHref="/deposits"
        backToLabel="Volver a depósitos"
        readOnly={isDepositReadOnly}
        readOnlyReason={readOnlyReason}
        readOnlySummaryOnly={Boolean(contextualDepositLock)}
      />
    </PageContent>
  );
}
