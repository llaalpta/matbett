"use client";

import {
  activationMethodOptions,
  claimMethodOptions,
  rewardTypeOptions,
  rewardValueTypeOptions,
  type AnchorCatalog,
  type AnchorOccurrences,
  type LifecycleReason,
  type RewardType,
  type RewardValueType,
} from "@matbett/shared";
import { Trash2 } from "lucide-react";
import {
  FieldArrayPath,
  FieldValues,
  Path,
  useController,
  useFormContext,
} from "react-hook-form";

import {
  BooleanSelectField,
  InputField,
  SelectField,
  StatusSelectField,
  TextareaField,
} from "@/components/atoms";
import { DateTimeField } from "@/components/atoms/DateTimeField";
import { EntityLifecycleSummary } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { RewardFormData, RewardServerModel } from "@/types/hooks";
import {
  getUsageTypeBadgeVariant,
  getUsageTypeLabel,
} from "@/utils/usageTypeUtils";

import { UsageConditionsForm, type UsageConditionsFormPaths } from "./UsageConditionsForm";

const isRewardType = (value: string): value is RewardType =>
  rewardTypeOptions.some((option) => option.value === value);

const isRewardValueType = (value: string): value is RewardValueType =>
  rewardValueTypeOptions.some((option) => option.value === value);

const compactLabelClassName =
  "text-muted-foreground text-[11px] font-medium leading-none";
const rewardTextGridClassName = "grid grid-cols-1 gap-2 lg:grid-cols-3";
const readOnlyFallbackReason = "No se puede modificar con el estado actual.";

type StatusSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
};

export interface RewardFormSharedProps {
  onRemove: () => void;
  canRemove?: boolean;
  removeDisabledReason?: string;
  isEditing?: boolean;
  rewardServerData?: RewardServerModel;
  anchorCatalog?: AnchorCatalog;
  anchorOccurrences?: AnchorOccurrences;
  isRewardDefinitionReadOnly?: boolean;
  rewardDefinitionReadOnlyReason?: string;
  isUsageConditionsReadOnly?: boolean;
  usageConditionsReadOnlyReason?: string;
  rewardStatusOptions?: StatusSelectOption[];
  rewardWarningReasons?: LifecycleReason[];
}

export type RewardFormPaths<
  T extends FieldValues,
  P extends FieldArrayPath<T>,
> = {
  reward?: Path<T>;
  id: Path<T>;
  type: Path<T>;
  valueType: Path<T>;
  value: Path<T>;
  activationMethod: Path<T>;
  claimMethod: Path<T>;
  activationRestrictions: Path<T>;
  status: Path<T>;
  statusDate: Path<T>;
  claimRestrictions: Path<T>;
  withdrawalRestrictions: Path<T>;
  stakeNotReturned: Path<T>;
  retentionRate: Path<T>;
  qualifyConditions: P;
  usageConditions: Path<T>;
  usageConditionsType: Path<T>;
};

export interface RewardFormBaseProps<
  T extends FieldValues,
  P extends FieldArrayPath<T>,
  Paths extends RewardFormPaths<T, P>,
> extends RewardFormSharedProps {
  paths: Paths;
  usagePaths: UsageConditionsFormPaths<T>;
  rewardType?: string;
  valueType?: string;
  usageType?: string;
  onTypeChange: (value: RewardFormData["type"]) => void;
  onValueTypeChange: (value: RewardFormData["valueType"]) => void;
  rewardValueForAnalysis?: number;
  depositRequiredForAnalysis?: number;
}

export function RewardFormBase<
  T extends FieldValues,
  P extends FieldArrayPath<T>,
  Paths extends RewardFormPaths<T, P>,
>({
  paths,
  usagePaths,
  rewardType,
  valueType,
  usageType,
  onTypeChange,
  onValueTypeChange,
  onRemove,
  canRemove = false,
  removeDisabledReason,
  anchorCatalog,
  anchorOccurrences,
  isRewardDefinitionReadOnly = false,
  rewardDefinitionReadOnlyReason,
  isUsageConditionsReadOnly = false,
  usageConditionsReadOnlyReason,
  rewardStatusOptions,
  rewardWarningReasons,
  rewardValueForAnalysis,
  depositRequiredForAnalysis,
}: RewardFormBaseProps<T, P, Paths>) {
  const { control } = useFormContext<T>();
  const spinsCountController = useController({
    control,
    name: usagePaths.casinoSpins.spinsCount,
  });

  const rewardTypeValue: string =
    typeof rewardType === "string" ? rewardType : "FREEBET";
  const valueTypeValue: string =
    typeof valueType === "string" ? valueType : "FIXED";
  const definitionAccessState =
    isRewardDefinitionReadOnly
      ? {
          label: "Bloqueada",
          reason: rewardDefinitionReadOnlyReason ?? readOnlyFallbackReason,
          summaryOnly: true,
        }
      : undefined;
  const usageAccessState =
    isUsageConditionsReadOnly
      ? {
          label: "Bloqueada",
          reason: usageConditionsReadOnlyReason ?? readOnlyFallbackReason,
          summaryOnly: true,
        }
    : undefined;
  const lifecycleLocks =
    definitionAccessState && usageAccessState
      ? definitionAccessState.reason === usageAccessState.reason
        ? [
            {
              code: "reward_structure_locked",
              label: "Configuración bloqueada",
              message: definitionAccessState.reason,
              affectedAreas: ["Definición básica", "Condiciones de uso"],
            },
          ]
        : [
            {
              code: "reward_definition_locked",
              label: "Definición bloqueada",
              message: definitionAccessState.reason,
              affectedAreas: ["Definición básica"],
            },
            {
              code: "reward_usage_locked",
              label: "Uso bloqueado",
              message: usageAccessState.reason,
              affectedAreas: ["Condiciones de uso"],
            },
          ]
      : [
          ...(definitionAccessState
            ? [
                {
                  code: "reward_definition_locked",
                  label: "Definición bloqueada",
                  message: definitionAccessState.reason,
                  affectedAreas: ["Definición básica"],
                },
              ]
            : []),
          ...(usageAccessState
            ? [
                {
                  code: "reward_usage_locked",
                  label: "Uso bloqueado",
                  message: usageAccessState.reason,
                  affectedAreas: ["Condiciones de uso"],
                },
              ]
            : []),
        ];
  const removeAction =
    canRemove || removeDisabledReason ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!canRemove}
              onClick={() => {
                if (canRemove) {
                  onRemove();
                }
              }}
              className={
                canRemove
                  ? "h-7 px-2 text-destructive hover:text-destructive/90"
                  : "text-muted-foreground h-7 px-2"
              }
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Eliminar
            </Button>
          </span>
        </TooltipTrigger>
        {removeDisabledReason ? (
          <TooltipContent sideOffset={6}>{removeDisabledReason}</TooltipContent>
        ) : null}
      </Tooltip>
    ) : null;
  const usageAction = usageType ? (
    <Badge variant={getUsageTypeBadgeVariant(String(usageType))}>
      {getUsageTypeLabel(String(usageType))}
    </Badge>
  ) : null;

  return (
    <div className="w-full space-y-3">
      <EntityLifecycleSummary
        warnings={rewardWarningReasons}
        locks={lifecycleLocks}
      />

      <FormSectionCard
        title="Definición básica"
        description="Tipo, valor, métodos y restricciones propias de la recompensa."
        action={removeAction}
        accessState={definitionAccessState}
      >
        <fieldset disabled={isRewardDefinitionReadOnly} className="space-y-3">
          <FormFieldGrid density="compact" align="end">
            <SelectField<T>
              name={paths.type}
              label="Tipo de recompensa"
              labelClassName={compactLabelClassName}
              options={rewardTypeOptions}
              size="sm"
              onValueChange={(value) => {
                if (isRewardType(value) && value !== rewardTypeValue) {
                  if (value === "CASINO_SPINS") {
                    onValueTypeChange("FIXED");
                  }
                  onTypeChange(value);
                }
              }}
              required
            />

            <SelectField<T>
              name={paths.valueType}
              label="Tipo de valor"
              labelClassName={compactLabelClassName}
              options={rewardValueTypeOptions}
              disabled={rewardTypeValue === "CASINO_SPINS"}
              size="sm"
              onValueChange={(value) => {
                if (rewardTypeValue === "CASINO_SPINS") {
                  onValueTypeChange("FIXED");
                  return;
                }
                if (isRewardValueType(value)) {
                  onValueTypeChange(value);
                }
              }}
              required
            />

            <InputField<T>
              name={paths.value}
              labelClassName={compactLabelClassName}
              label={
                rewardTypeValue === "CASINO_SPINS"
                  ? "Número de tiradas"
                  : valueTypeValue === "FIXED"
                    ? "Valor de la recompensa (€)"
                    : "Valor calculado (€)"
              }
              type="number"
              min={rewardTypeValue === "CASINO_SPINS" ? 1 : 0}
              step={valueTypeValue === "FIXED" ? 1 : 0.01}
              placeholder={
                rewardTypeValue === "CASINO_SPINS"
                  ? "ej: 50"
                  : valueTypeValue === "FIXED"
                    ? "ej: 20"
                    : "Se calculará automáticamente"
              }
              disabled={valueTypeValue === "CALCULATED_FROM_CONDITIONS"}
              size="sm"
              onValueChange={(value) => {
                if (
                  rewardTypeValue === "CASINO_SPINS" &&
                  typeof value === "number"
                ) {
                  spinsCountController.field.onChange(value);
                }
              }}
              required
            />

            {rewardTypeValue === "FREEBET" && (
              <InputField<T>
                name={paths.retentionRate}
                type="number"
                label="Retention rate %"
                labelClassName={compactLabelClassName}
                tooltip="Porcentaje esperado de conversión de la freebet para cálculos de matched betting."
                min={0}
                max={100}
                step={0.01}
                required
                treatZeroAsEmpty
                size="sm"
              />
            )}
          </FormFieldGrid>

          <FormFieldGrid density="compact" align="end">
            {rewardTypeValue === "FREEBET" && (
              <BooleanSelectField<T>
                name={paths.stakeNotReturned}
                label="Tratamiento del stake"
                tooltip="Al ganar con esta freebet, solo se recibe la ganancia neta, no el importe de la freebet."
                options={[
                  { value: true, label: "No se devuelve el stake (SNR)" },
                  { value: false, label: "Se devuelve el stake" },
                ]}
                size="sm"
                labelClassName={compactLabelClassName}
              />
            )}

            <SelectField<T>
              name={paths.activationMethod}
              label="Método de activación"
              labelClassName={compactLabelClassName}
              options={activationMethodOptions}
              size="sm"
              required
            />

            <SelectField<T>
              name={paths.claimMethod}
              label="Método de reclamación"
              labelClassName={compactLabelClassName}
              options={claimMethodOptions}
              size="sm"
              required
            />
          </FormFieldGrid>

          <div className={rewardTextGridClassName}>
            <TextareaField<T>
              name={paths.activationRestrictions}
              label="Restricciones de activación"
              labelClassName={compactLabelClassName}
              placeholder="Ej: Requiere verificación, opt-in o canje manual."
              rows={2}
              size="sm"
            />

            <TextareaField<T>
              name={paths.claimRestrictions}
              label="Restricciones de reclamación"
              labelClassName={compactLabelClassName}
              placeholder="Ej: Debe reclamarse en 48h; asignación manual en hasta 72h."
              rows={2}
              size="sm"
            />

            <TextareaField<T>
              name={paths.withdrawalRestrictions}
              label="Restricciones de retirada de saldo"
              labelClassName={compactLabelClassName}
              placeholder="Ej: Una retirada durante vigencia cancela bono/saldo promocional."
              rows={2}
              size="sm"
            />
          </div>
        </fieldset>
      </FormSectionCard>

      <FormSectionCard
        title="Estado"
        description="Estado actual de la recompensa en su ciclo de vida."
      >
        <FormFieldGrid density="compact" align="end">
          <StatusSelectField<T>
            name={paths.status}
            label="Estado"
            labelClassName={compactLabelClassName}
            options={rewardStatusOptions ?? []}
            size="sm"
            required
          />
          <DateTimeField<T>
            name={paths.statusDate}
            label="Fecha del cambio de estado"
            labelClassName={compactLabelClassName}
            tooltip="Fecha en la que la recompensa cambió a este estado"
            size="sm"
          />
        </FormFieldGrid>
      </FormSectionCard>

      <FormSectionCard
        title="Condiciones de uso"
        action={usageAction}
        accessState={usageAccessState}
      >
        <fieldset disabled={isUsageConditionsReadOnly}>
          <UsageConditionsForm<T>
            paths={usagePaths}
            anchorCatalog={anchorCatalog}
            anchorOccurrences={anchorOccurrences}
            rewardValueForAnalysis={rewardValueForAnalysis}
            depositRequiredForAnalysis={depositRequiredForAnalysis}
            density="compact"
          />
        </fieldset>
      </FormSectionCard>
    </div>
  );
}
