"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BookmakerAccountForm } from "@/components/molecules";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useBookmakerAccount,
  useUpdateBookmakerAccount,
} from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { BookmakerAccountFormData } from "@/types/hooks";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";

export default function EditBookmakerAccountPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const accountId = params.id;
  const {
    data: account,
    isLoading,
    error,
    refetch,
  } = useBookmakerAccount(accountId);
  const updateBookmakerAccount = useUpdateBookmakerAccount();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: BookmakerAccountFormData) => {
    clearApiError();

    try {
      await updateBookmakerAccount.mutateAsync({
        id: accountId,
        data,
      });
      notifySuccess("Cuenta actualizada.");
      router.push("/bookmaker-accounts");
    } catch (submitError) {
      setApiError(submitError, "No se pudo actualizar la cuenta.");
    }
  };

  if (isLoading) {
    return <LoadingState label="Cargando cuenta..." />;
  }

  if (error || !account) {
    return (
      <CenteredErrorState
        error={error}
        fallbackMessage="Cuenta no encontrada."
        onRetry={() => {
          void refetch();
        }}
        backHref="/bookmaker-accounts"
        backLabel="Volver a cuentas"
      />
    );
  }

  const accountLabel = formatBookmakerAccountLabel(account);
  const accountTypeLabel = getBookmakerAccountTypeLabel(account.accountType);

  return (
    <PageContent variant="form" reserveActionBar>
      <PageHeader
        eyebrow="Cuentas"
        title="Editar cuenta"
        description={`${accountLabel} · ${accountTypeLabel}`}
        actions={
          <Link href="/bookmaker-accounts">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a cuentas
            </Button>
          </Link>
        }
      />

      <BookmakerAccountForm
        initialData={account}
        onSubmit={handleSubmit}
        isLoading={updateBookmakerAccount.isPending}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        submitLabel="Guardar cambios"
        showBackButton
        backHref="/bookmaker-accounts"
        backToLabel="Volver a cuentas"
      />
    </PageContent>
  );
}
