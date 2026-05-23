"use client";

import type { Deposit } from "@matbett/shared";
import React, { useCallback } from "react";
import { FormProvider, type SubmitHandler } from "react-hook-form";

import { InputField, SelectField } from "@/components/atoms";
import { DateTimeField } from "@/components/atoms/DateTimeField";
import { ApiErrorBanner, ValidationErrorBanner } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { useDepositForm } from "@/hooks/useDepositForm";
import { useFormInvalidSubmitFocus } from "@/hooks/useFormInvalidSubmitFocus";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

type DepositFormData = Deposit;

interface DepositFormProps {
  onSubmit: SubmitHandler<DepositFormData>;
  initialData?: Partial<DepositFormData>;
  isLoading?: boolean;
  onValueChange?: (amount: number) => void;
  apiErrorMessage?: string | null;
  onDismissApiError?: () => void;
  showSubmitButton?: boolean;
  submitLabel?: string;
  readOnly?: boolean;
  readOnlyReason?: string;
}

export const DepositForm: React.FC<DepositFormProps> = ({
  onSubmit,
  initialData,
  isLoading = false,
  onValueChange,
  apiErrorMessage,
  onDismissApiError,
  showSubmitButton = true,
  submitLabel = "Registrar depósito",
  readOnly = false,
  readOnlyReason,
}) => {
  const { formMethods } = useDepositForm({
    initialData,
  });
  const { data: bookmakerAccountsResponse, isLoading: isLoadingAccounts } =
    useBookmakerAccounts({
      pageIndex: 0,
      pageSize: 100,
    });
  const bookmakerAccountOptions =
    bookmakerAccountsResponse?.data.map((account) => ({
      value: account.id,
      label: formatBookmakerAccountLabel(account),
    })) ?? [];
  const { formRef, validationBannerRef, focusFirstInvalidField } =
    useFormInvalidSubmitFocus();

  const handleAmountChange = useCallback(
    (value: number | undefined | string) => {
      if (!onValueChange || typeof value !== "number") {
        return;
      }
      onValueChange(value || 0);
    },
    [onValueChange]
  );

  const handleSubmit = formMethods.handleSubmit(
    onSubmit,
    focusFirstInvalidField
  );
  const resolvedReadOnlyReason =
    readOnlyReason ??
    "No se puede modificar este depósito con el estado actual.";

  return (
    <FormProvider {...formMethods}>
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <ValidationErrorBanner<DepositFormData>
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
          title="Datos del depósito"
          description="Importe, cuenta, fecha real del movimiento y código usado si aplica."
          accessState={
            readOnly
              ? {
                  label: "Bloqueada",
                  reason: resolvedReadOnlyReason,
                }
              : undefined
          }
        >
          <FormFieldGrid density="compact" align="end">
            <InputField<DepositFormData>
              control={formMethods.control}
              name="amount"
              label="Importe"
              type="number"
              min={0.01}
              step={0.01}
              placeholder="0.00"
              required
              treatZeroAsEmpty
              onValueChange={handleAmountChange}
              disabled={readOnly}
            />

            <SelectField<DepositFormData>
              control={formMethods.control}
              name="bookmakerAccountId"
              label="Cuenta"
              options={bookmakerAccountOptions}
              placeholder={
                isLoadingAccounts
                  ? "Cargando cuentas..."
                  : "Selecciona una cuenta"
              }
              disabled={
                readOnly ||
                isLoadingAccounts ||
                bookmakerAccountOptions.length === 0
              }
              required
            />

            <DateTimeField<DepositFormData>
              control={formMethods.control}
              name="date"
              label="Fecha del depósito"
              required
              disabled={readOnly}
            />

            <InputField<DepositFormData>
              control={formMethods.control}
              name="code"
              label="Código promocional"
              placeholder="Ej: WELCOME100"
              disabled={readOnly}
            />
          </FormFieldGrid>

          {!isLoadingAccounts && bookmakerAccountOptions.length === 0 ? (
            <p className="text-destructive text-sm">
              Necesitas crear una cuenta antes de registrar depósitos.
            </p>
          ) : null}
        </FormSectionCard>

        {showSubmitButton ? (
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isLoading || readOnly}
              title={readOnly ? resolvedReadOnlyReason : undefined}
            >
              {isLoading ? "Guardando..." : submitLabel}
            </Button>
          </div>
        ) : null}
      </form>
    </FormProvider>
  );
};
