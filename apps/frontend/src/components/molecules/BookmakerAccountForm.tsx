"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  bookmakerAccountTypeOptions,
  BookmakerAccountSchema,
  type BookmakerAccount,
} from "@matbett/shared";
import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { InputField, SelectField } from "@/components/atoms";
import { ApiErrorBanner, ValidationErrorBanner } from "@/components/feedback";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { useFormInvalidSubmitFocus } from "@/hooks/useFormInvalidSubmitFocus";

import { FormActionBar } from "./FormActionBar";

type BookmakerAccountFormValues = z.input<typeof BookmakerAccountSchema>;

type BookmakerAccountFormProps = {
  onSubmit: (data: BookmakerAccount) => Promise<void> | void;
  initialData?: Partial<BookmakerAccountFormValues>;
  isLoading?: boolean;
  apiErrorMessage?: string | null;
  onDismissApiError?: () => void;
  submitLabel?: string;
  showBackButton?: boolean;
  backHref?: string;
  backToLabel?: string;
  balancesReadOnly?: boolean;
};

export function BookmakerAccountForm({
  onSubmit,
  initialData,
  isLoading = false,
  apiErrorMessage,
  onDismissApiError,
  submitLabel = "Guardar cuenta",
  showBackButton = false,
  backHref,
  backToLabel,
  balancesReadOnly = false,
}: BookmakerAccountFormProps) {
  const defaultValues = useMemo<BookmakerAccountFormValues>(
    () => ({
      bookmaker: initialData?.bookmaker ?? "",
      accountType: initialData?.accountType ?? "SPORTSBOOK",
      accountIdentifier: initialData?.accountIdentifier ?? "",
      realBalance: initialData?.realBalance ?? 0,
      bonusBalance: initialData?.bonusBalance ?? 0,
      freebetBalance: initialData?.freebetBalance ?? 0,
    }),
    [initialData]
  );

  const formMethods = useForm<
    BookmakerAccountFormValues,
    undefined,
    BookmakerAccount
  >({
    resolver: zodResolver(BookmakerAccountSchema),
    defaultValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const { formRef, validationBannerRef, focusFirstInvalidField } =
    useFormInvalidSubmitFocus();
  const { handleSubmit, reset } = formMethods;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <FormProvider {...formMethods}>
      <form
        ref={formRef}
        onSubmit={handleSubmit(onSubmit, focusFirstInvalidField)}
        className="space-y-4"
      >
        <ValidationErrorBanner<BookmakerAccountFormValues>
          errors={formMethods.formState.errors}
          submitCount={formMethods.formState.submitCount}
          containerRef={validationBannerRef}
          mode="generic"
          onDismiss={() => formMethods.clearErrors()}
        />
        <ApiErrorBanner
          errorMessage={apiErrorMessage}
          onDismissError={onDismissApiError}
        />

        <FormSectionCard
          title="Identificación"
          description="Datos que identifican la cuenta en formularios de promociones, depósitos y apuestas."
        >
          <FormFieldGrid density="compact" align="end">
            <InputField<BookmakerAccountFormValues>
              name="bookmaker"
              label="Casa / exchange"
              placeholder="Bet365, Betfair Exchange, OrbitX..."
              required
            />
            <SelectField<BookmakerAccountFormValues>
              name="accountType"
              label="Tipo de cuenta"
              options={bookmakerAccountTypeOptions}
              required
            />
            <InputField<BookmakerAccountFormValues>
              name="accountIdentifier"
              label="Identificador"
              placeholder="usuario@email.com"
              required
            />
          </FormFieldGrid>
        </FormSectionCard>

        <FormSectionCard
          title="Saldos"
          description={
            balancesReadOnly
              ? "Saldos calculados desde movimientos de apertura, depósitos y apuestas."
              : "Saldo inicial de la cuenta. Después se actualizará por depósitos y apuestas."
          }
        >
          <FormFieldGrid density="compact" align="end">
            <InputField<BookmakerAccountFormValues>
              name="realBalance"
              label="Saldo real"
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              readOnly={balancesReadOnly}
            />
            <InputField<BookmakerAccountFormValues>
              name="bonusBalance"
              label="Saldo bono"
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              readOnly={balancesReadOnly}
            />
            <InputField<BookmakerAccountFormValues>
              name="freebetBalance"
              label="Saldo freebet"
              type="number"
              min={0}
              step={0.01}
              placeholder="0.00"
              readOnly={balancesReadOnly}
            />
          </FormFieldGrid>
        </FormSectionCard>

        <FormActionBar
          onDiscard={() => reset(defaultValues)}
          isLoading={isLoading}
          showBackButton={showBackButton}
          backHref={backHref}
          backToLabel={backToLabel}
          saveLabel={submitLabel}
          discardLabel="Descartar"
        />
      </form>
    </FormProvider>
  );
}
