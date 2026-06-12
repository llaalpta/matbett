"use client";

import type { AnchorCatalog, AnchorOccurrences } from "@matbett/shared";
import { useWatch, FieldValues, Path, useFormContext } from "react-hook-form";

import { BooleanSelectField } from "@/components/atoms";
import {
  BetLiveOddsPolicySelect,
  BetMultipleBetsFields,
  BetOddsRestrictionFields,
  BetStakeRestrictionFields,
  BetTextRestrictionsFields,
  type BetRestrictionsPaths,
} from "@/components/molecules/BetRestrictionsBlock";
import { TimeframeForm } from "@/components/molecules/TimeframeForm";
import type { TimeframePaths } from "@/components/molecules/TimeframeForm";
import { FormFieldGrid } from "@/components/ui/form-field-grid";

export interface FreeBetUsageFormPaths<T extends FieldValues>
  extends BetRestrictionsPaths<T> {
  timeframe: TimeframePaths<T>;
  mustUseComplete: Path<T>;
  lockWinningsUntilFullyUsed: Path<T>;
  voidConsumesBalance: Path<T>;
  allowLiveOddsChanges: Path<T>;
  oddsMin: Path<T>;
  oddsMax: Path<T>;
  stakeMin: Path<T>;
  stakeMax: Path<T>;
  betTypeRestrictions: Path<T>;
  selectionRestrictions: Path<T>;
  otherRestrictions: Path<T>;
  allowMultipleBets: Path<T>;
  multipleMinSelections: Path<T>;
  multipleMaxSelections: Path<T>;
  multipleMinOddsPerSelection: Path<T>;
  multipleMaxOddsPerSelection: Path<T>;
}

interface FreeBetUsageFormProps<T extends FieldValues> {
  paths: FreeBetUsageFormPaths<T>;
  anchorCatalog?: AnchorCatalog;
  anchorOccurrences?: AnchorOccurrences;
  density?: "default" | "compact";
}

/**
 * Formulario para condiciones de uso de FREEBET
 * Todos los campos planos siguiendo el schema FreeBetUsageConditionsSchema
 */
export function FreeBetUsageForm<T extends FieldValues>({
  paths,
  anchorCatalog,
  anchorOccurrences,
  density = "default",
}: FreeBetUsageFormProps<T>) {
  const { control } = useFormContext<T>();

  const mustUseComplete = useWatch({
    control,
    name: paths.mustUseComplete,
  });

  const isCompact = density === "compact";
  const compactLabelClassName =
    "text-muted-foreground text-[11px] font-medium leading-none";
  const allowsFractionalUse = mustUseComplete === false;

  return (
    <div className={isCompact ? "space-y-3" : "space-y-4"}>
      {/* Timeframe */}
      <TimeframeForm<T>
        paths={paths.timeframe}
        title="Plazo de uso"
        forceAbsolute={false}
        hideModeSelector={false}
        anchorCatalog={anchorCatalog}
        anchorOccurrences={anchorOccurrences}
        density={density}
      />

      {/* Comportamiento de uso - campos planos */}
      <FormFieldGrid
        density={isCompact ? "compact" : "default"}
        align={isCompact ? "end" : "start"}
      >
        <BooleanSelectField<T>
          name={paths.mustUseComplete}
          label="Uso de la freebet"
          tooltip="La freebet NO se puede dividir en multiples apuestas"
          options={[
            { value: true, label: "Una única apuesta" },
            { value: false, label: "Permite uso fraccionado" },
          ]}
          size={isCompact ? "sm" : "md"}
          labelClassName={isCompact ? compactLabelClassName : undefined}
        />
        {allowsFractionalUse && (
          <BooleanSelectField<T>
            name={paths.lockWinningsUntilFullyUsed}
            label="Ganancias al fraccionar"
            tooltip="Las ganancias quedan bloqueadas hasta usar todo el saldo"
            options={[
              { value: true, label: "Bloqueadas hasta usar completamente" },
              { value: false, label: "Disponibles según liquidación" },
            ]}
            size={isCompact ? "sm" : "md"}
            labelClassName={isCompact ? compactLabelClassName : undefined}
          />
        )}

        <BooleanSelectField<T>
          name={paths.voidConsumesBalance}
          label="Apuesta anulada"
          tooltip="Si una apuesta se anula (void), el saldo de la freebet se pierde"
          options={[
            { value: true, label: "Consume la freebet" },
            { value: false, label: "No consume la freebet" },
          ]}
          size={isCompact ? "sm" : "md"}
          labelClassName={isCompact ? compactLabelClassName : undefined}
        />

        <BetLiveOddsPolicySelect<T>
          path={paths.allowLiveOddsChanges}
          size={isCompact ? "sm" : "md"}
          labelClassName={isCompact ? compactLabelClassName : undefined}
        />
      </FormFieldGrid>

      {allowsFractionalUse ? (
        <BetStakeRestrictionFields<T>
          paths={{
            stakeMin: paths.stakeMin,
            stakeMax: paths.stakeMax,
          }}
          density={density}
        />
      ) : null}

      <BetOddsRestrictionFields<T>
        paths={{
          oddsMin: paths.oddsMin,
          oddsMax: paths.oddsMax,
        }}
        density={density}
      />

      <BetMultipleBetsFields<T>
        paths={{
          allowMultipleBets: paths.allowMultipleBets,
          multipleMinSelections: paths.multipleMinSelections,
          multipleMaxSelections: paths.multipleMaxSelections,
          multipleMinOddsPerSelection: paths.multipleMinOddsPerSelection,
          multipleMaxOddsPerSelection: paths.multipleMaxOddsPerSelection,
        }}
        density={density}
      />

      <BetTextRestrictionsFields<T>
        paths={{
          betTypeRestrictions: paths.betTypeRestrictions,
          selectionRestrictions: paths.selectionRestrictions,
          otherRestrictions: paths.otherRestrictions,
        }}
        density={density}
      />
    </div>
  );
}
