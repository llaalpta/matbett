"use client";

import { UpdateBetsBatchSchema, type UpdateBetsBatch } from "@matbett/shared";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BetBatchForm } from "@/components/molecules";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { useBetBatch, useUpdateBetBatch } from "@/hooks/api/useBets";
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
      router.push(`/bets/batches/${batchId}`);
    } catch (submitError) {
      setApiError(submitError, "No se pudo actualizar la operación.");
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
        backHref="/bets"
        backLabel="Volver a apuestas"
      />
    );
  }

  return (
    <PageContent reserveActionBar>
      <PageHeader
        eyebrow="Operaciones de apuestas"
        title="Editar operación de apuestas"
        description="Edita evento, apuestas relacionadas y contexto promocional de la operación."
        actions={
          <Link href={`/bets/batches/${batchId}`}>
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al detalle
            </Button>
          </Link>
        }
      />

      <BetBatchForm
        mode="edit"
        initialData={batch}
        onSubmit={handleSubmit}
        onDiscard={() => router.push(`/bets/batches/${batchId}`)}
        isLoading={updateBetBatch.isPending}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
      />
    </PageContent>
  );
}
