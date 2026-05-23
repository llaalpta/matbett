"use client";

import {
  activationMethodOptions,
  type AnchorCatalog,
  type AnchorOccurrences,
} from "@matbett/shared";
import { Trash2 } from "lucide-react";
import React from "react";

import { StatusSelectField, TypographyH3 } from "@/components/atoms";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { TextareaField } from "@/components/atoms/TextareaField";
import { EntityLifecycleSummary } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { FormSectionCard } from "@/components/ui/form-section-card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { usePhaseAccessLogic } from "@/hooks/domain/promotions/usePhaseAccessLogic";
import { usePhaseLogic } from "@/hooks/domain/promotions/usePhaseLogic";
import type { PromotionFormData, PhaseServerModel } from "@/types/hooks";

import { DateTimeField } from "../atoms";

import { PhaseRewardsTable } from "./promotions/PhaseRewardsTable";
import { TimeframeForm } from "./TimeframeForm";

const readOnlyFallbackReason = "No se puede modificar con el estado actual.";

interface PhaseFormProps {
  phaseIndex: number;
  onRemove?: () => void;
  removeDisabledReason?: string;
  isSimplified?: boolean;
  anchorCatalog?: AnchorCatalog;
  anchorOccurrences?: AnchorOccurrences;
  phaseServerData?: PhaseServerModel; // Datos del servidor para esta fase
  promotionId?: string;
}

export const PhaseForm: React.FC<PhaseFormProps> = ({
  phaseIndex,
  onRemove,
  removeDisabledReason,
  isSimplified = false,
  anchorCatalog,
  anchorOccurrences,
  phaseServerData,
  promotionId,
}) => {
  const {
    rewardsValues,
    promotionStatus,
    promotionTimeframe,
    phaseStatusValue,
    phaseTimeframe,
    namePath,
    descriptionPath,
    activationMethodPath,
    statusPath,
    statusDatePath,
    timeframePaths,
  } = usePhaseLogic({
    phaseIndex,
    phaseServerData,
  });
  const phaseAccess = usePhaseAccessLogic({
    isPersisted: Boolean(phaseServerData?.id),
    promotionStatus:
      typeof promotionStatus === "string" ? promotionStatus : undefined,
    phaseStatus:
      typeof phaseStatusValue === "string" ? phaseStatusValue : undefined,
    timeframe: phaseTimeframe,
    promotionTimeframe,
    anchorOccurrences,
    rewards: rewardsValues,
  });
  const rewards = phaseServerData?.rewards ?? [];
  const canAddReward =
    Boolean(promotionId && phaseServerData?.id) &&
    phaseAccess.isStructureEditable;
  const addRewardDisabledReason = !phaseServerData?.id
    ? "Guarda la promoción primero para añadir recompensas a esta fase."
    : phaseAccess.structureLockedReason;
  const structureAccessState = !phaseAccess.isStructureEditable
    ? {
        label: "Bloqueada",
        reason: phaseAccess.structureLockedReason ?? readOnlyFallbackReason,
        summaryOnly: true,
      }
    : undefined;
  const structureLock = structureAccessState
    ? {
        code: "phase_structure_locked",
        label: "Configuración bloqueada",
        message: structureAccessState.reason,
        affectedAreas: ["Información básica", "Duración de la fase"],
      }
    : undefined;

  const renderRewardsSection = () => (
    <PhaseRewardsTable
      rewards={rewards}
      phaseId={phaseServerData?.id}
      promotionId={promotionId}
      canAddReward={canAddReward}
      addRewardDisabledReason={addRewardDisabledReason}
    />
  );

  return (
    <div className="space-y-3">
      <EntityLifecycleSummary
        warnings={phaseAccess.warningReasons}
        locks={structureLock ? [structureLock] : undefined}
      />

      {!isSimplified ? (
        <div className="flex items-center justify-between">
          <TypographyH3>{`F${phaseIndex + 1}`}</TypographyH3>
          {onRemove || removeDisabledReason ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!onRemove || !phaseAccess.isStructureEditable}
                    onClick={() => {
                      if (!onRemove || !phaseAccess.isStructureEditable) {
                        return;
                      }
                      onRemove();
                    }}
                    className={
                      onRemove
                        ? "text-destructive hover:text-destructive/90"
                        : "text-muted-foreground"
                    }
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar fase
                  </Button>
                </span>
              </TooltipTrigger>
              {removeDisabledReason ? (
                <TooltipContent sideOffset={6}>
                  {removeDisabledReason}
                </TooltipContent>
              ) : null}
            </Tooltip>
          ) : null}
        </div>
      ) : (
        <TypographyH3>Fase principal</TypographyH3>
      )}

      <FormSectionCard
        title="Información básica"
        description="Nombre, descripción y activación de esta fase."
        accessState={structureAccessState}
      >
        <fieldset
          disabled={!phaseAccess.isStructureEditable}
          className="space-y-3"
        >
          <InputField<PromotionFormData>
            name={namePath}
            label="Nombre de la fase"
            placeholder="Ej: Depósito inicial, Apuesta de calificación, etc."
            size="sm"
            required
          />

          <TextareaField<PromotionFormData>
            name={descriptionPath}
            label="Descripción"
            placeholder="Describe qué debe hacer el usuario en esta fase"
            rows={2}
            size="sm"
          />

          <FormFieldGrid density="compact" align="end">
            <SelectField<PromotionFormData>
              name={activationMethodPath}
              label="Método de activación"
              options={activationMethodOptions}
              size="sm"
              required
            />
          </FormFieldGrid>
        </fieldset>
      </FormSectionCard>

      <FormSectionCard
        title="Estado"
        description="Estado actual de la fase en su ciclo de vida."
      >
        <FormFieldGrid density="compact" align="end">
          <StatusSelectField<PromotionFormData>
            name={statusPath}
            label="Estado"
            options={phaseAccess.statusOptions}
            size="sm"
            required
          />
          <DateTimeField<PromotionFormData>
            name={statusDatePath}
            label="Fecha del cambio de estado"
            tooltip="Fecha en la que la fase cambió a este estado"
            size="sm"
          />
        </FormFieldGrid>
      </FormSectionCard>

      <FormSectionCard
        title="Duración de la fase"
        description="Periodo en el que esta fase puede estar operativa."
        accessState={structureAccessState}
      >
        <fieldset disabled={!phaseAccess.isStructureEditable}>
          <TimeframeForm<PromotionFormData>
            paths={timeframePaths}
            anchorCatalog={anchorCatalog}
            anchorOccurrences={anchorOccurrences}
            title="Duración de la fase"
            density="compact"
          />
        </fieldset>
      </FormSectionCard>

      <div className="space-y-3">{renderRewardsSection()}</div>
    </div>
  );
};
