"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { BookmakerAccountForm } from "@/components/molecules";
import { Button } from "@/components/ui/button";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { useCreateBookmakerAccount } from "@/hooks/api/useBookmakerAccounts";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { BookmakerAccountFormData } from "@/types/hooks";

export default function NewBookmakerAccountPage() {
  const router = useRouter();
  const createBookmakerAccount = useCreateBookmakerAccount();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();

  const handleSubmit = async (data: BookmakerAccountFormData) => {
    clearApiError();

    try {
      await createBookmakerAccount.mutateAsync(data);
      notifySuccess("Cuenta creada.");
      router.push("/bookmaker-accounts");
    } catch (error) {
      setApiError(error, "No se pudo crear la cuenta.");
    }
  };

  return (
    <PageContent variant="form" reserveActionBar>
      <PageHeader
        eyebrow="Cuentas"
        title="Nueva cuenta"
        description="Registra una casa de apuestas o exchange para reutilizarla en promociones, depósitos y apuestas."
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
        onSubmit={handleSubmit}
        isLoading={createBookmakerAccount.isPending}
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        submitLabel="Crear cuenta"
        showBackButton
        backHref="/bookmaker-accounts"
        backToLabel="Volver a cuentas"
      />
    </PageContent>
  );
}
