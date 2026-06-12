"use client";

import { useParams, useRouter } from "next/navigation";

import { ApiErrorBanner, CenteredErrorState } from "@/components/feedback";
import { QualifyConditionRelatedRewardsTable } from "@/components/molecules/qualifyConditions/QualifyConditionRelatedRewardsTable";
import { QualifyConditionTrackingSection } from "@/components/molecules/qualifyConditions/QualifyConditionTrackingSection";
import { QualifyConditionStandaloneForm } from "@/components/organisms/QualifyConditionStandaloneForm";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { usePromotion } from "@/hooks/api/usePromotions";
import {
  useDeleteQualifyCondition,
  useQualifyCondition,
  useUpdateQualifyCondition,
} from "@/hooks/api/useQualifyConditions";
import { useQualifyConditionAccessLogic } from "@/hooks/domain/qualifyConditions/useQualifyConditionAccessLogic";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { RewardQualifyConditionFormData } from "@/types/hooks";

export default function QualifyConditionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const qualifyConditionId = params.id;
  const {
    data: qualifyCondition,
    isLoading,
    isError,
    error,
    refetch,
  } = useQualifyCondition(qualifyConditionId);
  const { data: promotionData } = usePromotion(qualifyCondition?.promotionId);
  const updateMutation = useUpdateQualifyCondition();
  const deleteMutation = useDeleteQualifyCondition();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const qualifyConditionAccess = useQualifyConditionAccessLogic({
    isPersisted: Boolean(qualifyCondition?.id),
    conditionId: qualifyCondition?.id,
    conditionType: qualifyCondition?.type,
    conditionStatus: qualifyCondition?.status,
    promotion: promotionData,
    timeframe: qualifyCondition?.timeframe,
  });
  const handleSubmit = async (data: RewardQualifyConditionFormData) => {
    clearApiError();
    try {
      await updateMutation.mutateAsync({
        id: qualifyConditionId,
        data,
      });
      notifySuccess("Condición actualizada.");
      router.refresh();
    } catch (submitError) {
      setApiError(
        submitError,
        "No se pudo actualizar la condición de calificación."
      );
    }
  };
  const deleteDisabledReason =
    qualifyCondition && !qualifyCondition.canDelete
      ? "Elimina antes las recompensas, apuestas o depósitos vinculados a esta condición."
      : undefined;

  const handleDelete = async () => {
    if (deleteDisabledReason) {
      return;
    }

    clearApiError();

    try {
      await deleteMutation.mutateAsync({ id: qualifyConditionId });
      notifySuccess("Condición eliminada.");
      router.push("/qualify-conditions");
    } catch (deleteError) {
      setApiError(
        deleteError,
        "No se pudo eliminar la condición de calificación."
      );
    }
  };

  if (isLoading) {
    return <LoadingState label="Cargando condición..." />;
  }

  if (isError || !qualifyCondition) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudo cargar la condición."
        onRetry={() => {
          void refetch();
        }}
        backHref="/qualify-conditions"
        backLabel="Volver"
      />
    );
  }

  return (
    <PageContent reserveActionBar spacing="compact">
      <PageHeader
        eyebrow="Condiciones de calificación"
        title="Editar condición de calificación"
        description="Definición, estado y tracking manual de la condición."
        actions={
          <DetailDeleteAction
            label="Eliminar condición"
            dialogTitle="Eliminar condición de calificación"
            dialogDescription="Se eliminará la condición de calificación seleccionada. Esta acción no se puede deshacer."
            confirmText="Eliminar condición"
            isPending={deleteMutation.isPending}
            disabledReason={deleteDisabledReason}
            onConfirm={() => {
              void handleDelete();
            }}
          />
        }
      />

      <ApiErrorBanner
        errorMessage={apiErrorMessage}
        onDismissError={clearApiError}
      />

      <QualifyConditionRelatedRewardsTable
        rewards={qualifyCondition.linkedRewards}
        promotionId={promotionData?.id ?? qualifyCondition.promotionId}
        promotionName={qualifyCondition.promotionName}
      />

      <QualifyConditionStandaloneForm
        promotionId={qualifyCondition.promotionId}
        promotionData={promotionData ?? undefined}
        initialData={qualifyCondition}
        onSubmit={handleSubmit}
        isSubmitting={updateMutation.isPending}
      />

      <QualifyConditionTrackingSection
        condition={qualifyCondition}
        canLaunchBetEntry={qualifyConditionAccess.canLaunchBetEntry}
        betEntryHref={`/bets/new/from-qualify-condition/${qualifyConditionId}`}
        canLaunchDepositEntry={qualifyConditionAccess.canLaunchDepositEntry}
        depositEntryDisabledReason={
          qualifyConditionAccess.depositEntryDisabledReason
        }
        promotionData={
          promotionData
            ? {
                id: promotionData.id,
                bookmakerAccountId: promotionData.bookmakerAccountId,
              }
            : undefined
        }
      />
    </PageContent>
  );
}
