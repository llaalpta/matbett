"use client";

import { UpdateBetsBatchSchema, type UpdateBetsBatch } from "@matbett/shared";
import { useParams, useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BetBatchForm } from "@/components/molecules";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useBetBatch,
  useDeleteBetBatch,
  useUpdateBetBatch,
} from "@/hooks/api/useBets";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";

const persistedParticipationPrefix = "persisted:";

function isPersistedParticipationKey(participationKey: string) {
  return participationKey.startsWith(persistedParticipationPrefix);
}

function extractPersistedParticipationId(participationKey: string) {
  return participationKey.slice(persistedParticipationPrefix.length);
}

function toUpdatePayload(data: UpdateBetsBatch): UpdateBetsBatch {
  return UpdateBetsBatchSchema.parse({
    ...data,
    calculation: {
      scenarioId: data.calculation.scenarioId,
      target: data.calculation.target?.participationKey
        ? isPersistedParticipationKey(data.calculation.target.participationKey)
          ? {
              participationId: extractPersistedParticipationId(
                data.calculation.target.participationKey
              ),
            }
          : {
              participationKey: data.calculation.target.participationKey,
            }
        : undefined,
    },
  });
}

export default function EditBetPage() {
  const params = useParams();
  const router = useRouter();
  const paramId = params.id;
  const batchId =
    typeof paramId === "string"
      ? paramId
      : Array.isArray(paramId)
        ? (paramId[0] ?? "")
        : "";

  const { data: batch, isLoading, error } = useBetBatch(batchId);
  const updateBetBatch = useUpdateBetBatch();
  const deleteBetBatch = useDeleteBetBatch();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: UpdateBetsBatch) => {
    clearApiError();
    try {
      await updateBetBatch.mutateAsync({
        id: batchId,
        data: toUpdatePayload(data),
      });
      notifySuccess("Operación actualizada.");
    } catch (submitError) {
      setApiError(submitError, "No se pudo actualizar la operación.");
    }
  };

  const handleDelete = async () => {
    clearApiError();
    try {
      await deleteBetBatch.mutateAsync({ id: batchId });
      notifySuccess("Operación eliminada.");
      router.push("/bets/batches");
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar la operación.");
    }
  };

  if (isLoading) {
    return <LoadingState label="Cargando operación..." />;
  }

  if (error || !batch) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="Operación no encontrada."
        backHref="/bets/batches"
        backLabel="Volver a operaciones"
      />
    );
  }

  return (
    <PageContent reserveActionBar>
      <PageHeader
        eyebrow="Operaciones de apuestas"
        title="Operación de apuestas"
        description="Consulta y edita evento, apuestas relacionadas y contexto promocional de la operación."
        actions={
          <DetailDeleteAction
            label="Eliminar operación"
            dialogTitle="Eliminar operación"
            dialogDescription="Se eliminará la operación completa con sus apuestas y participaciones. Esta acción no se puede deshacer."
            confirmText="Eliminar operación"
            isPending={deleteBetBatch.isPending}
            onConfirm={() => {
              void handleDelete();
            }}
          />
        }
      />

      <BetBatchForm
        mode="edit"
        initialData={batch}
        onSubmit={handleSubmit}
        onDiscard={() => router.push("/bets/batches")}
        isLoading={updateBetBatch.isPending}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        showBackButton
        backHref="/bets/batches"
        backToLabel="Volver a operaciones"
      />
    </PageContent>
  );
}
