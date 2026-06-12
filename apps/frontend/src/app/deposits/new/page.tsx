"use client";

import { ArrowLeft, WalletCards } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { DepositForm } from "@/components/molecules/DepositForm";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { useDeposits } from "@/hooks/api/useDeposits";
import { useDepositAccountOptions } from "@/hooks/domain/deposits/useDepositAccountOptions";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { DepositFormData } from "@/types/hooks";

export default function NewDepositPage() {
  const router = useRouter();
  const { createDeposit, isCreating } = useDeposits();
  const {
    accounts: bookmakerAccounts,
    options: bookmakerAccountOptions,
    defaultBookmakerAccountId,
    isLoading: isLoadingAccounts,
    error: bookmakerAccountsError,
  } = useDepositAccountOptions();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: DepositFormData) => {
    clearApiError();
    try {
      await createDeposit({
        bookmakerAccountId: data.bookmakerAccountId,
        amount: data.amount,
        date: data.date,
        code: data.code,
      });
      notifySuccess("Depósito registrado.");
      router.push("/deposits");
    } catch (error) {
      setApiError(error, "No se pudo registrar el depósito.");
    }
  };

  if (isLoadingAccounts) {
    return <LoadingState label="Cargando cuentas..." />;
  }

  if (bookmakerAccountsError) {
    return (
      <CenteredErrorState
        error={bookmakerAccountsError}
        fallbackMessage="No se pudieron cargar las cuentas necesarias para registrar depósitos."
        backHref="/deposits"
        backLabel="Volver a depósitos"
      />
    );
  }

  if (bookmakerAccounts.length === 0) {
    return (
      <PageContent variant="form">
        <PageHeader
          eyebrow="Depósitos"
          title="Nuevo depósito"
          description="Registra un movimiento real de entrada en una cuenta de bookmaker."
          actions={
            <Link href="/deposits">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a depósitos
              </Button>
            </Link>
          }
        />
        <EmptyState
          icon={WalletCards}
          title="Necesitas una cuenta"
          description="El registro de depósitos utiliza cuentas reales del usuario. Crea una cuenta antes de continuar."
          action={
            <>
              <Link href="/bookmaker-accounts/new">
                <Button>Crear cuenta</Button>
              </Link>
              <Link href="/bookmaker-accounts">
                <Button variant="outline">Ver cuentas</Button>
              </Link>
            </>
          }
        />
      </PageContent>
    );
  }

  return (
    <PageContent variant="form" reserveActionBar>
      <PageHeader
        eyebrow="Depósitos"
        title="Nuevo depósito"
        description="Registra un movimiento real de entrada en una cuenta de bookmaker."
        actions={
          <Link href="/deposits">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a depósitos
            </Button>
          </Link>
        }
      />

      <DepositForm
        initialData={{ bookmakerAccountId: defaultBookmakerAccountId }}
        onSubmit={handleSubmit}
        isLoading={isCreating}
        bookmakerAccountOptions={bookmakerAccountOptions}
        isLoadingBookmakerAccounts={isLoadingAccounts}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        actionsVariant="fixed"
        onDiscard={() => router.push("/deposits")}
      />
    </PageContent>
  );
}
