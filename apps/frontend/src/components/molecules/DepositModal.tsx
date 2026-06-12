"use client";

import React, { useMemo, useState } from "react";

import { CenteredErrorState } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingState } from "@/components/ui/loading-state";
import { useDeposit, useDeposits } from "@/hooks/api/useDeposits";
import { useDepositAccountOptions } from "@/hooks/domain/deposits/useDepositAccountOptions";
import { useApiErrorMessage } from "@/hooks/useApiErrorMessage";
import { useApiSuccessToast } from "@/hooks/useApiSuccessToast";
import type { DepositFormData } from "@/types/hooks";
import type { RewardDepositQualifyConditionFormData } from "@/types/ui";

import { DepositForm } from "./DepositForm";
import { DepositWarnings } from "./DepositWarnings";

export interface DepositRegistrationContext {
  promotionId: string;
  rewardId: string;
  qualifyConditionId: string;
  phaseId?: string;
  bookmakerAccountId?: string;
}

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  context?: DepositRegistrationContext;
  qualifyCondition?: RewardDepositQualifyConditionFormData;
  onSuccess?: () => void;
  onValueChange?: (amount: number) => void;
  initialData?: Partial<DepositFormData>;
  depositId?: string;
}

export function DepositModal({
  isOpen,
  onClose,
  title = "Registrar depósito",
  context,
  qualifyCondition,
  onSuccess,
  onValueChange,
  initialData,
  depositId,
}: DepositModalProps) {
  const { createDeposit, updateDeposit, isCreating, isUpdating } =
    useDeposits();
  const { data: existingDeposit, isLoading: isFetchingDeposit } = useDeposit(
    depositId || ""
  );
  const {
    options: bookmakerAccountOptions,
    isLoading: isLoadingAccounts,
    error: bookmakerAccountsError,
  } = useDepositAccountOptions();
  const { apiErrorMessage, clearApiError, setApiError } = useApiErrorMessage();
  const { notifySuccess } = useApiSuccessToast();
  const [depositAmount, setDepositAmount] = useState(0);

  const isUpdate = Boolean(depositId);
  const formInitialData = useMemo(
    () =>
      existingDeposit ||
      (context?.bookmakerAccountId
        ? {
            ...initialData,
            bookmakerAccountId:
              initialData?.bookmakerAccountId ?? context.bookmakerAccountId,
          }
        : initialData),
    [context?.bookmakerAccountId, existingDeposit, initialData]
  );

  const handleSubmit = async (depositData: DepositFormData) => {
    const basePayload = {
      bookmakerAccountId: depositData.bookmakerAccountId,
      amount: depositData.amount,
      date: depositData.date,
      code: depositData.code,
    };

    const createPayload = context
      ? {
          ...basePayload,
          participations: [
            {
              role: "QUALIFY_TRACKING" as const,
              promotionId: context.promotionId,
              phaseId: context.phaseId,
              rewardId: context.rewardId,
              qualifyConditionId: context.qualifyConditionId,
              countsAsQualification: true,
            },
          ],
        }
      : basePayload;

    clearApiError();
    try {
      if (isUpdate && depositId) {
        await updateDeposit({ id: depositId, data: basePayload });
      } else {
        await createDeposit(createPayload);
      }
      notifySuccess(
        isUpdate ? "Depósito actualizado." : "Depósito registrado."
      );
      onSuccess?.();
      onClose();
    } catch (error) {
      setApiError(error, "No se pudo guardar el depósito.");
    }
  };

  const isLoading = isFetchingDeposit || (isUpdate ? isUpdating : isCreating);

  const handleValueChange = (amount: number) => {
    setDepositAmount(amount);
    onValueChange?.(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {qualifyCondition ? (
          <DepositWarnings
            depositAmount={depositAmount}
            qualifyCondition={qualifyCondition}
          />
        ) : null}

        {bookmakerAccountsError ? (
          <CenteredErrorState
            error={bookmakerAccountsError}
            fallbackMessage="No se pudieron cargar las cuentas necesarias para registrar depósitos."
          />
        ) : isFetchingDeposit ? (
          <LoadingState label="Cargando depósito..." />
        ) : (
          <DepositForm
            onSubmit={handleSubmit}
            initialData={formInitialData}
            isLoading={isLoading}
            bookmakerAccountOptions={bookmakerAccountOptions}
            isLoadingBookmakerAccounts={isLoadingAccounts}
            onValueChange={handleValueChange}
            apiErrorMessage={apiErrorMessage}
            onDismissApiError={clearApiError}
            actionsVariant="inline"
            submitLabel={isUpdate ? "Guardar depósito" : "Registrar depósito"}
          />
        )}

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
