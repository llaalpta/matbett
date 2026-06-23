"use client";

import { useParams, useRouter } from "next/navigation";

import { ApiErrorBanner } from "@/components/feedback";
import { RewardPromotionContextTable } from "@/components/molecules/rewards/RewardPromotionContextTable";
import { RewardQualifyConditionsTable } from "@/components/molecules/rewards/RewardQualifyConditionsTable";
import { RewardRelatedActivitySection } from "@/components/molecules/rewards/RewardRelatedActivitySection";
import { RewardStandaloneForm } from "@/components/organisms/RewardStandaloneForm";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { usePromotion } from "@/hooks/api/usePromotions";
import { useDeleteReward, useReward } from "@/hooks/api/useRewards";
import { useRewardAccessLogic } from "@/hooks/domain/rewards/useRewardAccessLogic";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";

export default function RewardDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const rewardId = params.id;
  const { data: reward } = useReward(rewardId);
  const { data: promotion } = usePromotion(reward?.promotionId);
  const deleteReward = useDeleteReward();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const rewardAccess = useRewardAccessLogic({
    isPersisted: Boolean(reward?.id),
    rewardType: reward?.type,
    rewardStatus: reward?.status,
    claimMethod: reward?.claimMethod,
    qualifyConditionStatuses: reward?.qualifyConditions.map(
      (condition) => condition.status
    ),
    promotion,
    phaseId: reward?.phaseId,
    usageConditions: reward?.usageConditions,
    usageTracking: reward?.usageTracking,
    usageTimeframe: reward?.usageConditions?.timeframe,
    promotionTimeframe: promotion?.timeframe,
  });
  const deleteDisabledReason =
    reward && !reward.canDelete
      ? "Elimina antes las condiciones de calificación asociadas a esta recompensa."
      : undefined;

  const handleDelete = async () => {
    if (deleteDisabledReason) {
      return;
    }

    clearApiError();

    try {
      await deleteReward.mutateAsync({ id: rewardId });
      notifySuccess("Recompensa eliminada.");
      router.push("/rewards");
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar la recompensa.");
    }
  };

  return (
    <PageContent reserveActionBar>
      <PageHeader
        eyebrow="Recompensas"
        title="Detalle de recompensa"
        description="Definición, estado, condiciones y tracking de uso de la recompensa."
        actions={
          reward ? (
            <DetailDeleteAction
              label="Eliminar recompensa"
              dialogTitle="Eliminar recompensa"
              dialogDescription="Se eliminará la recompensa seleccionada. Esta acción no se puede deshacer."
              confirmText="Eliminar recompensa"
              isPending={deleteReward.isPending}
              disabledReason={deleteDisabledReason}
              onConfirm={() => {
                void handleDelete();
              }}
            />
          ) : null
        }
      />

      <ApiErrorBanner
        errorMessage={apiErrorMessage}
        onDismissError={clearApiError}
      />

      {reward ? (
        <RewardPromotionContextTable reward={reward} promotion={promotion} />
      ) : null}

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">
            Definición y condiciones de uso
          </h2>
        </div>
        <RewardStandaloneForm rewardId={rewardId} />
      </section>

      {reward ? (
        <RewardQualifyConditionsTable
          reward={reward}
          canAdd={rewardAccess.isStructureEditable}
          disabledReason={rewardAccess.structureLockedReason}
        />
      ) : null}

      {reward ? (
        <RewardRelatedActivitySection
          rewardId={reward.id}
          relatedTrackingCounts={reward.relatedTrackingCounts}
          canLaunchBetEntry={rewardAccess.canLaunchBetEntry}
          betEntryHref={`/bets/new/from-reward/${rewardId}`}
          betEntryDisabledReason={rewardAccess.betEntryDisabledReason}
        />
      ) : null}
    </PageContent>
  );
}
