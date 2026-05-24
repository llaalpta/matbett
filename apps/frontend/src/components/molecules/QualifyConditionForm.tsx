"use client";

import {
  type QualifyConditionType,
  type AnchorCatalog,
  type AnchorOccurrences,
} from "@matbett/shared";
import { FileText, Trash2 } from "lucide-react";
import { FieldValues, Path, useFormContext } from "react-hook-form";

import {
  BooleanSelectField,
  SelectField,
  StatusSelectField,
  TextareaField,
} from "@/components/atoms";
import { DateTimeField } from "@/components/atoms/DateTimeField";
import { EntityLifecycleSummary } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useQualifyConditionAccessLogic } from "@/hooks/domain/qualifyConditions/useQualifyConditionAccessLogic";
import { useQualifyConditionLogic } from "@/hooks/domain/qualifyConditions/useQualifyConditionLogic";
import type { PromotionServerModel, RewardServerModel } from "@/types/hooks";
import type { RewardQualifyConditionServerModel } from "@/types/hooks";

import {
  DepositCondition,
  type DepositConditionPaths,
  QualifyBetCondition,
  type QualifyBetConditionPaths,
  LossesCashbackCondition,
  type LossesCashbackConditionPaths,
} from "./conditions";
import { TimeframeForm, type TimeframePaths } from "./TimeframeForm";

const hasRecordKey = (
  value: unknown,
  key: string
): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  key in value;

const getNestedValue = (value: unknown, path: string): unknown => {
  if (!path) {
    return value;
  }

  return path.split(".").reduce<unknown>((current, key) => {
    if (!hasRecordKey(current, key)) {
      return undefined;
    }
    return current[key];
  }, value);
};

const compactLabelClassName =
  "text-muted-foreground text-[11px] font-medium leading-none";
const readOnlyFallbackReason = "No se puede modificar con el estado actual.";

export interface QualifyConditionFormPaths<T extends FieldValues> {
  basePath: Path<T> | "";
  type: Path<T>;
  status: Path<T>;
  statusDate: Path<T>;
  description: Path<T>;
  otherRestrictions: Path<T>;
  timeframe: TimeframePaths<T>;
  contributesToRewardValue: Path<T>;
  deposit: DepositConditionPaths<T>;
  bet: QualifyBetConditionPaths<T>;
  lossesCashback: LossesCashbackConditionPaths<T>;
}

interface QualifyConditionFormProps<T extends FieldValues> {
  paths: QualifyConditionFormPaths<T>;
  rewardType?: string;
  conditionId?: string;
  onRemove: () => void;
  canRemove?: boolean;
  removeDisabledReason?: string;
  rewardValueType?: string;
  rewardHasContributingCondition?: boolean;
  isEditing?: boolean;
  onViewTracking?: () => void;
  onTypeChange?: (newType: QualifyConditionType) => void;
  anchorCatalog?: AnchorCatalog;
  anchorOccurrences?: AnchorOccurrences;
  promotionTimeframe?: unknown;
  promotion?: PromotionServerModel | null;
  conditionServerData?: RewardQualifyConditionServerModel;
  rewardStatus?: RewardServerModel["status"] | string;
  promotionStatus?: NonNullable<PromotionServerModel>["status"] | string;
  phaseStatus?:
    | NonNullable<PromotionServerModel>["phases"][number]["status"]
    | string;
  readOnly?: boolean;
  readOnlyReason?: string;
}

export function QualifyConditionForm<T extends FieldValues>({
  paths,
  rewardType,
  conditionId,
  onRemove,
  canRemove = false,
  removeDisabledReason,
  rewardValueType,
  rewardHasContributingCondition = false,
  isEditing = false,
  onViewTracking,
  onTypeChange,
  anchorCatalog,
  anchorOccurrences,
  promotionTimeframe,
  promotion,
  conditionServerData,
  rewardStatus,
  promotionStatus,
  phaseStatus,
  readOnly = false,
  readOnlyReason,
}: QualifyConditionFormProps<T>) {
  const { control, watch } = useFormContext<T>();
  const formValues = watch();
  const { getValidConditionType, conditionType, availableConditionOptions } =
    useQualifyConditionLogic({
      typePath: paths.type,
      rewardType,
    });
  const currentStatus = watch(paths.status);
  const timeframe = getNestedValue(
    formValues,
    paths.basePath === "" ? "timeframe" : `${paths.basePath}.timeframe`
  );
  const contributesToRewardValue = watch(paths.contributesToRewardValue);
  const allowRetriesValue = watch(paths.bet.allowRetries);
  const maxAttemptsValue = watch(paths.bet.maxAttempts);
  const currentAttempts =
    conditionServerData?.type === "BET" &&
    conditionServerData.tracking?.type === "BET"
      ? conditionServerData.tracking.currentAttempts
      : undefined;
  const qualifyConditionAccess = useQualifyConditionAccessLogic({
    isPersisted: Boolean(conditionId),
    conditionId,
    conditionType,
    conditionStatus:
      typeof currentStatus === "string" ? currentStatus : undefined,
    promotion: promotion ?? null,
    timeframe,
    promotionTimeframe: promotionTimeframe ?? promotion?.timeframe,
    anchorOccurrences,
    allowRetries:
      typeof allowRetriesValue === "boolean" ? allowRetriesValue : undefined,
    maxAttempts:
      typeof maxAttemptsValue === "number" ? maxAttemptsValue : undefined,
    currentAttempts,
    rewardStatus,
    promotionStatus,
    phaseStatus,
  });
  const definitionReadOnly =
    readOnly || !qualifyConditionAccess.isDefinitionEditable;
  const definitionReadOnlyReason =
    readOnlyReason ?? qualifyConditionAccess.definitionLockedReason;
  const statusReadOnly = readOnly || !qualifyConditionAccess.canEditStatus;
  const statusReadOnlyReason =
    readOnlyReason ?? qualifyConditionAccess.statusLockedReason;
  const statusAccessState = statusReadOnly
    ? {
        label: "Bloqueada",
        reason: statusReadOnlyReason ?? readOnlyFallbackReason,
        summaryOnly: true,
      }
    : undefined;
  const definitionAccessState = definitionReadOnly
    ? {
        label: "Bloqueada",
        reason: definitionReadOnlyReason ?? readOnlyFallbackReason,
        summaryOnly: true,
      }
    : undefined;
  const lifecycleLocks =
    definitionAccessState && statusAccessState
      ? definitionAccessState.reason === statusAccessState.reason
        ? [
            {
              code: "qualify_condition_access_locked",
              label: "Edición bloqueada",
              message: definitionAccessState.reason,
              affectedAreas: ["Definición", "Estado"],
            },
          ]
        : [
            {
              code: "qualify_condition_definition_locked",
              label: "Definición bloqueada",
              message: definitionAccessState.reason,
              affectedAreas: [
                "Definición básica",
                "Periodo de calificación",
                "Detalle de condición",
              ],
            },
            {
              code: "qualify_condition_status_locked",
              label: "Estado bloqueado",
              message: statusAccessState.reason,
              affectedAreas: ["Estado"],
            },
          ]
      : [
          ...(definitionAccessState
            ? [
                {
                  code: "qualify_condition_definition_locked",
                  label: "Definición bloqueada",
                  message: definitionAccessState.reason,
                  affectedAreas: [
                    "Definición básica",
                    "Periodo de calificación",
                    "Detalle de condición",
                  ],
                },
              ]
            : []),
          ...(statusAccessState
            ? [
                {
                  code: "qualify_condition_status_locked",
                  label: "Estado bloqueado",
                  message: statusAccessState.reason,
                  affectedAreas: ["Estado"],
                },
              ]
            : []),
        ];
  const trackingLock =
    isEditing &&
    (qualifyConditionAccess.supportsBetRegistration ||
      qualifyConditionAccess.supportsDepositRegistration) &&
    !qualifyConditionAccess.canRegisterTrackingAction &&
    qualifyConditionAccess.trackingActionDisabledReason
      ? {
          code: "qualify_condition_tracking_locked",
          label: "Tracking bloqueado",
          message: qualifyConditionAccess.trackingActionDisabledReason,
          affectedAreas: ["Registro de tracking"],
        }
      : undefined;
  const removeAction =
    canRemove || removeDisabledReason ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!canRemove || definitionReadOnly}
              onClick={() => {
                if (!canRemove || definitionReadOnly) {
                  return;
                }
                onRemove();
              }}
              className={
                canRemove
                  ? "text-destructive hover:text-destructive/90 h-7 px-2"
                  : "text-muted-foreground h-7 px-2"
              }
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Eliminar
            </Button>
          </span>
        </TooltipTrigger>
        {removeDisabledReason || definitionReadOnlyReason ? (
          <TooltipContent sideOffset={6}>
            {definitionReadOnlyReason ?? removeDisabledReason}
          </TooltipContent>
        ) : null}
      </Tooltip>
    ) : null;

  const trackingAction =
    conditionType === "DEPOSIT" && isEditing && onViewTracking ? (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onViewTracking}
        className="h-7 px-2 text-xs"
      >
        <FileText className="mr-1.5 h-3.5 w-3.5" />
        Ver tracking
      </Button>
    ) : null;

  return (
    <div className="space-y-3">
      <EntityLifecycleSummary
        warnings={qualifyConditionAccess.warningReasons}
        locks={
          trackingLock ? [...lifecycleLocks, trackingLock] : lifecycleLocks
        }
      />

      <FormSectionCard
        title="Definición básica"
        description="Tipo, cálculo del valor y descripción operativa de la condición."
        action={removeAction}
        accessState={definitionAccessState}
      >
        <fieldset disabled={definitionReadOnly} className="space-y-3">
          <FormFieldGrid density="compact" align="end">
            <SelectField<T>
              control={control}
              name={paths.type}
              label="Tipo de condición"
              labelClassName={compactLabelClassName}
              options={availableConditionOptions}
              placeholder="Seleccionar tipo de condición"
              size="sm"
              onValueChange={(value) => {
                const validType = getValidConditionType(value);
                if (!validType) {
                  return;
                }
                onTypeChange?.(validType);
              }}
              required
            />

            {(conditionType === "DEPOSIT" || conditionType === "BET") &&
            rewardValueType === "CALCULATED_FROM_CONDITIONS" ? (
              <BooleanSelectField<T>
                control={control}
                name={paths.contributesToRewardValue}
                label="Cálculo del valor de recompensa"
                labelClassName={compactLabelClassName}
                tooltip={
                  !contributesToRewardValue && rewardHasContributingCondition
                    ? "Otra condición ya está marcada para calcular el valor."
                    : undefined
                }
                options={[
                  { value: false, label: "Valor fijado en recompensa" },
                  {
                    value: true,
                    label:
                      conditionType === "DEPOSIT"
                        ? "Se calcula por depósito"
                        : "Se calcula por apuesta",
                  },
                ]}
                disabled={
                  !contributesToRewardValue && rewardHasContributingCondition
                }
                size="sm"
              />
            ) : null}
          </FormFieldGrid>

          <TextareaField<T>
            control={control}
            name={paths.description}
            label="Descripción"
            labelClassName={compactLabelClassName}
            placeholder="Describe brevemente esta condición de calificación..."
            rows={2}
            size="sm"
          />
        </fieldset>
      </FormSectionCard>

      <FormSectionCard
        title="Estado"
        description="Estado actual de la condición en su ciclo de vida."
        accessState={statusAccessState}
      >
        <FormFieldGrid density="compact" align="end">
          <StatusSelectField<T>
            control={control}
            name={paths.status}
            label="Estado"
            labelClassName={compactLabelClassName}
            options={qualifyConditionAccess.statusOptions}
            disabled={statusReadOnly}
            tooltip={statusReadOnlyReason}
            size="sm"
            required
          />
          <DateTimeField<T>
            control={control}
            name={paths.statusDate}
            label="Fecha del cambio de estado"
            labelClassName={compactLabelClassName}
            disabled={statusReadOnly}
            tooltip={statusReadOnlyReason}
            size="sm"
          />
        </FormFieldGrid>
      </FormSectionCard>

      <FormSectionCard
        title="Periodo de calificación"
        description="Ventana temporal en la que puede cumplirse la condición."
        accessState={definitionAccessState}
      >
        <fieldset disabled={definitionReadOnly}>
          <TimeframeForm<T>
            paths={paths.timeframe}
            title="Plazo de calificación"
            forceAbsolute={false}
            hideModeSelector={false}
            anchorCatalog={anchorCatalog}
            anchorOccurrences={anchorOccurrences}
            dependencySubjectLabel="Esta condición de calificación"
            density="compact"
          />
        </fieldset>
      </FormSectionCard>

      <FormSectionCard
        title="Detalle de condición"
        description="Reglas concretas que debe cumplir el usuario."
        action={trackingAction}
        accessState={definitionAccessState}
      >
        {conditionType === "DEPOSIT" ? (
          <DepositCondition<T>
            control={control}
            paths={paths.deposit}
            readOnly={definitionReadOnly}
            density="compact"
          />
        ) : null}

        {conditionType === "BET" ? (
          <fieldset disabled={definitionReadOnly}>
            <QualifyBetCondition<T>
              control={control}
              paths={paths.bet}
              density="compact"
            />
          </fieldset>
        ) : null}

        {conditionType === "LOSSES_CASHBACK" ? (
          <fieldset disabled={definitionReadOnly}>
            <LossesCashbackCondition<T>
              control={control}
              paths={paths.lossesCashback}
              density="compact"
            />
          </fieldset>
        ) : null}
      </FormSectionCard>
    </div>
  );
}
