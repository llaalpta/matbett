"use client";

import {
  RegisterBetsBatchSchema,
  type RegisterBetsBatch,
  type UpdateBetsBatch,
} from "@matbett/shared";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { useCreateBetBatch } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { BetBatchInitialContext } from "@/hooks/useBetBatchForm";

import { BetBatchForm } from "./BetBatchForm";

type BetNewPageContentProps = {
  initialContext?: BetBatchInitialContext;
  backHref?: string;
  backLabel?: string;
};

function toRegisterPayload(data: UpdateBetsBatch): RegisterBetsBatch {
  const shouldIncludeCalculationTarget =
    data.strategy.kind === "HEDGE" && Boolean(data.calculation.scenarioId);

  return RegisterBetsBatchSchema.parse({
    operation: data.operation,
    strategy: data.strategy,
    calculation: {
      scenarioId: data.calculation.scenarioId,
      target:
        shouldIncludeCalculationTarget &&
        data.calculation.target?.participationKey
          ? {
              participationKey: data.calculation.target.participationKey,
            }
          : undefined,
    },
    events: data.events,
    profit: data.profit,
    risk: data.risk,
    yield: data.yield,
    legs: data.legs.map(({ betId: _betId, ...leg }) => leg),
  });
}

export function BetNewPageContent({
  initialContext,
  backHref = "/bets",
  backLabel = "Volver a apuestas",
}: BetNewPageContentProps) {
  const router = useRouter();
  const {
    data: bookmakerAccountsResponse,
    isLoading: isBookmakerAccountsLoading,
    error: bookmakerAccountsError,
    refetch: refetchBookmakerAccounts,
  } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 1,
  });
  const createBetBatch = useCreateBetBatch();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const hasBookmakerAccounts =
    (bookmakerAccountsResponse?.data.length ?? 0) > 0;

  const handleSubmit = async (data: UpdateBetsBatch) => {
    clearApiError();
    try {
      const result = await createBetBatch.mutateAsync(toRegisterPayload(data));
      notifySuccess("Operación de apuestas registrada.");
      router.push(`/bets/batches/${result.id}`);
    } catch (error) {
      setApiError(error, "No se pudo registrar la operación.");
    }
  };

  if (isBookmakerAccountsLoading) {
    return <LoadingState label="Cargando cuentas de bookmaker..." />;
  }

  if (bookmakerAccountsError) {
    return (
      <CenteredErrorState
        error={bookmakerAccountsError}
        fallbackMessage="No se pudieron cargar las cuentas de bookmaker."
        onRetry={() => {
          void refetchBookmakerAccounts();
        }}
        backHref={backHref}
        backLabel={backLabel}
      />
    );
  }

  return (
    <PageContent
      reserveActionBar={hasBookmakerAccounts}
      className="overflow-x-hidden"
    >
      <div className="mb-4 flex flex-wrap items-start gap-3">
        <Link href={backHref}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl leading-tight font-bold">
            Nueva operación de apuestas
          </h1>
          <p className="text-muted-foreground text-sm">
            Registra evento, apuestas relacionadas y contexto promocional en una
            sola operación.
          </p>
        </div>
      </div>

      {!hasBookmakerAccounts ? (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Necesitas una cuenta de bookmaker</CardTitle>
            <CardDescription>
              El registro de apuestas usa cuentas reales de bookmaker. Crea al
              menos una antes de registrar tu primera operación.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/bookmaker-accounts/new">
              <Button>Crear cuenta</Button>
            </Link>
            <Link href="/bookmaker-accounts">
              <Button variant="outline">Ver cuentas</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <BetBatchForm
          mode="create"
          initialContext={initialContext}
          onSubmit={handleSubmit}
          onDiscard={() => router.push(backHref)}
          isLoading={createBetBatch.isPending}
          apiErrorMessage={apiErrorMessage}
          onDismissApiError={clearApiError}
        />
      )}
    </PageContent>
  );
}
