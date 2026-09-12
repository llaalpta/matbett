"use client";

import { useParams, useRouter } from "next/navigation";

import { CenteredErrorState } from "@/components/feedback";
import { BookmakerAccountForm } from "@/components/molecules";
import { AccountLedgerSection } from "@/components/molecules/bookmakerAccounts/AccountLedgerSection";
import { DetailDeleteAction } from "@/components/ui/detail-delete-action";
import { LoadingState } from "@/components/ui/loading-state";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import {
  useBookmakerAccount,
  useDeleteBookmakerAccount,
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
  const deleteBookmakerAccount = useDeleteBookmakerAccount();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: BookmakerAccountFormData) => {
    clearApiError();
    const { realBalance, bonusBalance, freebetBalance, ...editableData } = data;
    void realBalance;
    void bonusBalance;
    void freebetBalance;

    try {
      await updateBookmakerAccount.mutateAsync({
        id: accountId,
        data: editableData,
      });
      notifySuccess("Cuenta actualizada.");
      router.push("/bookmaker-accounts");
    } catch (submitError) {
      setApiError(submitError, "No se pudo actualizar la cuenta.");
    }
  };

  const handleDelete = async () => {
    clearApiError();

    try {
      await deleteBookmakerAccount.mutateAsync({ id: accountId });
      notifySuccess("Cuenta eliminada.");
      router.push("/bookmaker-accounts");
    } catch (deleteError) {
      setApiError(deleteError, "No se pudo eliminar la cuenta.");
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
          <DetailDeleteAction
            label="Eliminar cuenta"
            dialogTitle="Eliminar cuenta"
            dialogDescription={`Se eliminará la cuenta ${accountLabel}. Esta acción fallará si todavía hay promociones, apuestas o depósitos relacionados.`}
            confirmText="Eliminar cuenta"
            isPending={deleteBookmakerAccount.isPending}
            onConfirm={() => {
              void handleDelete();
            }}
          />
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
        balancesReadOnly
      />

      <AccountLedgerSection accountId={account.id} />
    </PageContent>
  );
}
