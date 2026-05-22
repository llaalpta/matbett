"use client";

import { useParams } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BetBatchDetailPageContent } from "@/components/molecules/bets/BetBatchDetailPageContent";
import { LoadingState } from "@/components/ui/loading-state";
import { useBetBatch } from "@/hooks/api/useBets";

export default function BetBatchDetailPage() {
  const params = useParams();
  const paramId = params.id;
  const batchId =
    typeof paramId === "string"
      ? paramId
      : Array.isArray(paramId)
        ? (paramId[0] ?? "")
        : "";

  const { data: batch, isLoading, error } = useBetBatch(batchId);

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

  return <BetBatchDetailPageContent batch={batch} />;
}
