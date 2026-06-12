"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { PromotionForm } from "@/components/organisms/PromotionForm";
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
import { PageHeader } from "@/components/ui/page-header";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useCreatePromotion } from "@/hooks/api/usePromotions";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { PromotionFormData } from "@/types/hooks";

export default function NewPromotionPage() {
  const router = useRouter();
  const createPromotion = useCreatePromotion();
  const {
    data: bookmakerAccountsResponse,
    isLoading: isLoadingAccounts,
    error: bookmakerAccountsError,
  } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const bookmakerAccounts = bookmakerAccountsResponse?.data ?? [];

  const handleSubmit = async (data: PromotionFormData) => {
    clearApiError();
    try {
      const created = await createPromotion.mutateAsync(data);
      notifySuccess("Promoción creada.");
      router.push(`/promotions/${created.id}`);
    } catch (error) {
      setApiError(error, "No se pudo crear la promoción.");
    }
  };

  if (isLoadingAccounts) {
    return <LoadingState label="Cargando cuentas..." />;
  }

  if (bookmakerAccountsError) {
    return (
      <PageContent variant="form">
        <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-lg border p-6 text-sm">
          No se pudieron cargar las cuentas necesarias para registrar
          promociones.
        </div>
      </PageContent>
    );
  }

  if (bookmakerAccounts.length === 0) {
    return (
      <PageContent variant="form">
        <Card>
          <CardHeader>
            <CardTitle>Necesitas una cuenta</CardTitle>
            <CardDescription>
              Las promociones deben quedar asociadas a una cuenta real del
              usuario. Crea una cuenta antes de continuar.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Link href="/bookmaker-accounts/new">
              <Button>Crear cuenta</Button>
            </Link>
            <Link href="/bookmaker-accounts">
              <Button variant="outline">Ver cuentas</Button>
            </Link>
          </CardContent>
        </Card>
      </PageContent>
    );
  }

  return (
    <PageContent variant="form" spacing="loose" reserveActionBar>
      <PageHeader
        eyebrow="Promociones"
        title="Registrar promoción"
        description="Crea una promoción borrador con una fase inicial. Añade recompensas y condiciones desde el detalle después de guardar."
        actions={
          <Link href="/promotions">
            <Button variant="outline" size="sm">
              Volver a promociones
            </Button>
          </Link>
        }
      />

      <PromotionForm
        apiErrorMessage={apiErrorMessage}
        onDismissApiError={clearApiError}
        onSubmit={handleSubmit}
        isLoading={createPromotion.isPending}
        showBackButton
        backToLabel="Volver a promociones"
        backHref="/promotions"
      />
    </PageContent>
  );
}
