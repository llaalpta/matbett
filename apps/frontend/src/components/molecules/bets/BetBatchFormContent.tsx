"use client";

import type { UpdateBetsBatch } from "@matbett/shared";
import { useFormContext } from "react-hook-form";

import { ApiErrorBanner, ValidationErrorBanner } from "@/components/feedback";
import { FormActionBar } from "@/components/molecules/FormActionBar";
import { useBetAdjustmentAvailabilitySync } from "@/hooks/domain/bets/useBetAdjustmentAvailabilitySync";
import { useCombinedMainOddsSync } from "@/hooks/domain/bets/useCombinedMainOddsSync";
import { useSingleMatchedBettingSelectionSync } from "@/hooks/domain/bets/useSingleMatchedBettingSelectionSync";
import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { useFormInvalidSubmitFocus } from "@/hooks/useFormInvalidSubmitFocus";

import { BetBatchEntryContextBanner } from "./BetBatchEntryContextBanner";
import { BetBatchLegsSection } from "./BetBatchLegsSection";
import { BetBatchSetupSection } from "./BetBatchSetupSection";
import { BetBatchSummarySection } from "./BetBatchSummarySection";
import type { BetBatchFormProps, BookmakerAccountLike } from "./types";

type BetBatchFormContentProps = Pick<
  BetBatchFormProps,
  | "mode"
  | "initialContext"
  | "onSubmit"
  | "onDiscard"
  | "isLoading"
  | "apiErrorMessage"
  | "onDismissApiError"
  | "showBackButton"
  | "backHref"
  | "backToLabel"
> & {
  bookmakerAccounts: BookmakerAccountLike[];
  hasBookmakerAccountsLoaded: boolean;
  defaultBookmakerAccountId: string;
};

export function BetBatchFormContent({
  mode,
  initialContext,
  onSubmit,
  onDiscard,
  isLoading = false,
  apiErrorMessage,
  onDismissApiError,
  showBackButton,
  backHref,
  backToLabel,
  bookmakerAccounts,
  hasBookmakerAccountsLoaded,
  defaultBookmakerAccountId,
}: BetBatchFormContentProps) {
  const form = useFormContext<BetBatchFormValues, undefined, UpdateBetsBatch>();
  const { formRef, validationBannerRef, focusFirstInvalidField } =
    useFormInvalidSubmitFocus();

  useSingleMatchedBettingSelectionSync();
  useCombinedMainOddsSync();
  useBetAdjustmentAvailabilitySync({
    bookmakerAccounts,
    hasBookmakerAccountsLoaded,
  });

  return (
    <form
      ref={formRef}
      onSubmit={form.handleSubmit(onSubmit, focusFirstInvalidField)}
      className="min-w-0 space-y-3"
    >
      <ValidationErrorBanner<BetBatchFormValues>
        errors={form.formState.errors}
        submitCount={form.formState.submitCount}
        containerRef={validationBannerRef}
        mode="all"
        onDismiss={() => form.clearErrors()}
      />
      <ApiErrorBanner
        errorMessage={apiErrorMessage}
        onDismissError={onDismissApiError}
      />
      <BetBatchEntryContextBanner initialContext={initialContext} />

      <BetBatchSetupSection
        mode={mode}
        defaultBookmakerAccountId={defaultBookmakerAccountId}
      />
      <BetBatchLegsSection mode={mode} bookmakerAccounts={bookmakerAccounts} />
      <BetBatchSummarySection />

      <FormActionBar
        onDiscard={onDiscard}
        isLoading={isLoading}
        showBackButton={showBackButton}
        backHref={backHref}
        backToLabel={backToLabel}
        saveLabel={
          mode === "create" ? "Registrar operación" : "Guardar cambios"
        }
        discardLabel="Descartar"
      />
    </form>
  );
}
