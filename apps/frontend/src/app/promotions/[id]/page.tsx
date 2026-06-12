"use client";

import { useParams, useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { PromotionForm } from "@/components/organisms/PromotionForm";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useDeletePromotion,
  usePromotion,
  useUpdatePromotion,
} from "@/hooks/api/usePromotions";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { PromotionFormData } from "@/types/hooks";

export default function PromotionEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const promotionId = params.id;
  const query = usePromotion(promotionId);
  const { data: promotion, isLoading, error, refetch } = query;
  const updatePromotion = useUpdatePromotion();
  const deletePromotion = useDeletePromotion();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: PromotionFormData) => {
    clearApiError();
    try {
      await updatePromotion.mutateAsync({ id: promotionId, data });
      notifySuccess("Promoción actualizada.");
    } catch (error) {
      setApiError(error, "No se pudo actualizar la promoción.");
    }
  };

  const handleDeletePromotion = async () => {
    clearApiError();
    try {
      await deletePromotion.mutateAsync({ id: promotionId });
      notifySuccess("Promoción eliminada.");
      router.push("/promotions");
    } catch (error) {
      setApiError(error, "No se pudo eliminar la promoción.");
    }
  };

  if (isLoading) {
    return <LoadingState label="Cargando promoción..." />;
  }

  if (error || !promotion) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="Promoción no encontrada."
        onRetry={() => {
          void refetch();
        }}
        backHref="/promotions"
        backLabel="Volver a promociones"
      />
    );
  }

  return (
    <PageContent reserveActionBar>
      <PageHeader
        eyebrow="Promociones"
        title="Detalle de promoción"
        description={`${promotion.name}${promotion.description ? ` - ${promotion.description}` : ""}`}
        actions={
          <DetailDeleteAction
            label="Eliminar promoción"
            dialogTitle="Eliminar promoción"
            dialogDescription="Esta acción eliminará la promoción y todos sus datos asociados."
            confirmText="Eliminar promoción"
            isPending={deletePromotion.isPending}
            onConfirm={() => {
              void handleDeletePromotion();
            }}
          />
        }
      />

      <PromotionForm
        initialData={promotion}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        onSubmit={handleSubmit}
        isLoading={updatePromotion.isPending}
        promotionId={promotionId}
        showBackButton
        backToLabel="Volver a promociones"
        backHref="/promotions"
      />
    </PageContent>
  );
}
