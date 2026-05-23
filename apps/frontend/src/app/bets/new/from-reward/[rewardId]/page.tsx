"use client";

import { useParams } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BetNewPageContent } from "@/components/molecules/bets/BetNewPageContent";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { useBetNewFromRewardContext } from "@/hooks/domain/bets/useBetNewFromRewardContext";

export default function NewBetFromRewardPage() {
  const params = useParams<{ rewardId: string }>();
  const rewardId = params.rewardId;
  const {
    initialContext,
    isLoading,
    isError,
    error,
    unavailableReason,
    retry,
  } = useBetNewFromRewardContext(rewardId);

  if (isLoading) {
    return <LoadingState label="Cargando contexto de recompensa..." />;
  }

  if (isError) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudo cargar el contexto de la recompensa."
        onRetry={retry}
        backHref={`/rewards/${rewardId}`}
        backLabel="Volver a la recompensa"
      />
    );
  }

  if (!initialContext) {
    return (
      <PageContent variant="form">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>No se puede precargar esta recompensa</CardTitle>
            <CardDescription>
              {unavailableReason ??
                "El contexto de esta recompensa no está disponible para registrar apuestas."}
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      </PageContent>
    );
  }

  return (
    <BetNewPageContent
      initialContext={initialContext}
      backHref={`/rewards/${rewardId}`}
      backLabel="Volver a la recompensa"
    />
  );
}
