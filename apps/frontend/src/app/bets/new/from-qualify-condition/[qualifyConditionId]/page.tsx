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
import { useBetNewFromQualifyConditionContext } from "@/hooks/domain/bets/useBetNewFromQualifyConditionContext";

export default function NewBetFromQualifyConditionPage() {
  const params = useParams<{ qualifyConditionId: string }>();
  const qualifyConditionId = params.qualifyConditionId;
  const {
    initialContext,
    isLoading,
    isError,
    error,
    unavailableReason,
    retry,
  } = useBetNewFromQualifyConditionContext(qualifyConditionId);

  if (isLoading) {
    return <LoadingState label="Cargando contexto de condición..." />;
  }

  if (isError) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="No se pudo cargar el contexto de la condición."
        onRetry={retry}
        backHref={`/qualify-conditions/${qualifyConditionId}`}
        backLabel="Volver a la condición"
      />
    );
  }

  if (!initialContext) {
    return (
      <PageContent variant="form">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>No se puede precargar esta condición</CardTitle>
            <CardDescription>
              {unavailableReason ??
                "El contexto de esta condición no está disponible para registrar apuestas."}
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
      backHref={`/qualify-conditions/${qualifyConditionId}`}
      backLabel="Volver a la condición"
    />
  );
}
