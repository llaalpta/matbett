"use client";

import {
  activationMethodOptions,
  promotionCardinalityOptions,
} from "@matbett/shared";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { DateTimeField } from "@/components/atoms/DateTimeField";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { StatusSelectField } from "@/components/atoms/StatusSelectField";
import { TextareaField } from "@/components/atoms/TextareaField";
import { EntityLifecycleSummary } from "@/components/feedback";
import { Checkbox } from "@/components/ui/checkbox";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { usePromotionAccessLogic } from "@/hooks/domain/promotions/usePromotionAccessLogic";
import { usePromotionStatusDateSync } from "@/hooks/useStatusDateSync";
import type { PromotionFormData, PromotionServerModel } from "@/types/hooks";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

interface PromotionBasicInfoFormProps {
  onSinglePhaseChange?: (value: PromotionFormData["cardinality"]) => void;
  onNameChange?: (value: string | number | undefined) => void;
  onDescriptionChange?: (value: string | undefined) => void;
  serverData?: PromotionServerModel;
}

const addDays = (date: Date, days: number) => {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
};
const readOnlyFallbackReason = "No se puede modificar con el estado actual.";

export function PromotionBasicInfoForm({
  onSinglePhaseChange,
  onNameChange,
  onDescriptionChange,
  serverData,
}: PromotionBasicInfoFormProps) {
  const { control, setValue, getValues } = useFormContext<PromotionFormData>();
  const promotionStatus = useWatch({ control, name: "status" });
  const promotionTimeframe = useWatch({ control, name: "timeframe" });
  const promotionTimeframeEnd = useWatch({ control, name: "timeframe.end" });
  const phases = useWatch({ control, name: "phases" });
  const hasNoTimeframeEnd = !promotionTimeframeEnd;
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
  const firstBookmakerAccountId = bookmakerAccountOptions[0]?.value;

  usePromotionStatusDateSync({
    control,
    setValue,
    statusPath: "status",
    datePath: "statusDate",
    serverDates: serverData
      ? {
          activatedAt: serverData.activatedAt ?? null,
          completedAt: serverData.completedAt ?? null,
          expiredAt: serverData.expiredAt ?? null,
        }
      : undefined,
  });

  useEffect(() => {
    if (!firstBookmakerAccountId) {
      return;
    }

    if (!getValues("bookmakerAccountId")) {
      setValue("bookmakerAccountId", firstBookmakerAccountId);
    }
  }, [firstBookmakerAccountId, getValues, setValue]);

  const handleSinglePhaseChange = (value: string) => {
    if (value === "SINGLE" || value === "MULTIPLE") {
      onSinglePhaseChange?.(value);
    }
  };
  const promotionAccess = usePromotionAccessLogic({
    isPersisted: Boolean(serverData?.id),
    promotionStatus:
      typeof promotionStatus === "string" ? promotionStatus : undefined,
    timeframe: promotionTimeframe,
    phases,
  });
  const structureAccessState = !promotionAccess.isStructureEditable
    ? {
        label: "Bloqueada",
        reason: promotionAccess.structureLockedReason ?? readOnlyFallbackReason,
        summaryOnly: true,
      }
    : undefined;
  const structureLock = structureAccessState
    ? {
        code: "promotion_structure_locked",
        label: "Configuración bloqueada",
        message: structureAccessState.reason,
        affectedAreas: ["Definición básica", "Periodo de promoción"],
      }
    : undefined;

  const handleNoTimeframeEndChange = (checked: boolean) => {
    if (checked) {
      setValue("timeframe.end", undefined, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
      return;
    }

    const start = getValues("timeframe.start");
    setValue(
      "timeframe.end",
      addDays(start instanceof Date ? start : new Date(), 7),
      {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      }
    );
  };

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        <EntityLifecycleSummary
          warnings={promotionAccess.warningReasons}
          locks={structureLock ? [structureLock] : undefined}
        />

        <FormSectionCard
          title="Definición básica"
          description="Cuenta, tipo, activación e identificación de la promoción."
          accessState={structureAccessState}
        >
          <fieldset
            disabled={!promotionAccess.isStructureEditable}
            className="space-y-3"
          >
            <FormFieldGrid density="compact" align="end">
              <SelectField<PromotionFormData>
                name="bookmakerAccountId"
                label="Cuenta de la promoción"
                options={bookmakerAccountOptions}
                placeholder={
                  isLoadingAccounts
                    ? "Cargando cuentas..."
                    : "Selecciona una cuenta"
                }
                disabled={
                  isLoadingAccounts || bookmakerAccountOptions.length === 0
                }
                size="sm"
                required
              />
              <SelectField<PromotionFormData>
                name="cardinality"
                label="Tipo de promoción"
                options={promotionCardinalityOptions}
                onValueChange={handleSinglePhaseChange}
                size="sm"
                required
              />
              <SelectField<PromotionFormData>
                name="activationMethod"
                label="Método de activación"
                options={activationMethodOptions}
                size="sm"
              />
            </FormFieldGrid>

            {!isLoadingAccounts && bookmakerAccountOptions.length === 0 ? (
              <p className="text-destructive text-sm">
                Necesitas crear una cuenta antes de registrar promociones.
              </p>
            ) : null}

            <InputField<PromotionFormData>
              name="name"
              label="Nombre"
              onValueChange={onNameChange}
              size="sm"
              required
            />

            <TextareaField<PromotionFormData>
              name="description"
              label="Descripción"
              rows={2}
              size="sm"
              onValueChange={onDescriptionChange}
            />
          </fieldset>
        </FormSectionCard>

        <FormSectionCard
          title="Estado"
          description="Estado actual de la promoción en su ciclo de vida."
        >
          <FormFieldGrid density="compact" align="end">
            <StatusSelectField<PromotionFormData>
              name="status"
              label="Estado"
              options={promotionAccess.statusOptions}
              size="sm"
              required
            />
            <DateTimeField<PromotionFormData>
              name="statusDate"
              label="Fecha del cambio de estado"
              tooltip="Fecha en la que la promoción cambió a este estado"
              size="sm"
            />
          </FormFieldGrid>
        </FormSectionCard>
      </div>

      <FormSectionCard
        title="Periodo de promoción"
        description="Ventana temporal global de la promoción."
        accessState={structureAccessState}
      >
        <fieldset disabled={!promotionAccess.isStructureEditable}>
          <FormFieldGrid density="compact" align="end">
            <DateTimeField<PromotionFormData>
              name="timeframe.start"
              label="Fecha de inicio de la promoción"
              size="sm"
              required
            />
            <div className="space-y-2">
              <DateTimeField<PromotionFormData>
                name="timeframe.end"
                label="Fecha de finalización de la promoción"
                disabled={hasNoTimeframeEnd}
                tooltip="Opcional solo para promociones abiertas. Las fases, condiciones y uso de recompensas mantienen sus propios plazos."
                size="sm"
              />
              <label className="text-muted-foreground flex min-h-8 items-center gap-2 text-sm">
                <Checkbox
                  checked={hasNoTimeframeEnd}
                  onCheckedChange={(checked) => {
                    handleNoTimeframeEndChange(checked === true);
                  }}
                  disabled={!promotionAccess.isStructureEditable}
                />
                Sin fecha de fin
              </label>
            </div>
          </FormFieldGrid>
        </fieldset>
      </FormSectionCard>
    </div>
  );
}
