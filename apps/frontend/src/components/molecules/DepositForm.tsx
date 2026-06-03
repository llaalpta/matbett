"use client";

import React, { useCallback } from "react";
import { FormProvider, type SubmitHandler } from "react-hook-form";

import { InputField, SelectField } from "@/components/atoms";
import { DateTimeField } from "@/components/atoms/DateTimeField";
import { ApiErrorBanner, ValidationErrorBanner } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { useDepositForm } from "@/hooks/domain/deposits/useDepositForm";
import { useFormInvalidSubmitFocus } from "@/hooks/useFormInvalidSubmitFocus";
import type { DepositFormData } from "@/types/hooks";

import { FormActionBar } from "./FormActionBar";

type DepositAccountOption = {
  value: string;
  label: string;
};

type DepositFormActionsVariant = "fixed" | "inline" | "none";

interface DepositFormProps {
  onSubmit: SubmitHandler<DepositFormData>;
  initialData?: Partial<DepositFormData>;
  isLoading?: boolean;
  bookmakerAccountOptions: readonly DepositAccountOption[];
  isLoadingBookmakerAccounts?: boolean;
  onValueChange?: (amount: number) => void;
  apiErrorMessage?: string | null;
  onDismissApiError?: () => void;
  actionsVariant?: DepositFormActionsVariant;
  submitLabel?: string;
  onDiscard?: () => void;
  discardLabel?: string;
  showBackButton?: boolean;
  backHref?: string;
  backToLabel?: string;
  readOnly?: boolean;
  readOnlyReason?: string;
  readOnlySummaryOnly?: boolean;
}

export const DepositForm: React.FC<DepositFormProps> = ({
  onSubmit,
  initialData,
  isLoading = false,
  bookmakerAccountOptions,
  isLoadingBookmakerAccounts = false,
  onValueChange,
  apiErrorMessage,
  onDismissApiError,
  actionsVariant = "inline",
  submitLabel = "Registrar depósito",
  onDiscard,
  discardLabel = "Descartar",
  showBackButton = false,
  backHref,
  backToLabel,
  readOnly = false,
  readOnlyReason,
  readOnlySummaryOnly = false,
}) => {
  const { formMethods } = useDepositForm({
    initialData,
  });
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
  const isSubmitDisabled = isLoading || readOnly;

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
                  summaryOnly: readOnlySummaryOnly,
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
                isLoadingBookmakerAccounts
                  ? "Cargando cuentas..."
                  : "Selecciona una cuenta"
              }
              disabled={
                readOnly ||
                isLoadingBookmakerAccounts ||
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

          {!isLoadingBookmakerAccounts &&
          bookmakerAccountOptions.length === 0 ? (
            <p className="text-destructive text-sm">
              Necesitas crear una cuenta antes de registrar depósitos.
            </p>
          ) : null}
        </FormSectionCard>

        {actionsVariant === "fixed" && onDiscard ? (
          <FormActionBar
            onDiscard={onDiscard}
            isLoading={isLoading}
            isDisabled={readOnly}
            showBackButton={showBackButton}
            backHref={backHref}
            backToLabel={backToLabel}
            saveLabel={submitLabel}
            discardLabel={discardLabel}
          />
        ) : null}

        {actionsVariant === "inline" ? (
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSubmitDisabled}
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
