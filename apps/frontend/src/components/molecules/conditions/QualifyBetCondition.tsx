"use client";

import { useEffect } from "react";
import {
  Control,
  FieldValues,
  Path,
  useController,
  useWatch,
} from "react-hook-form";

import { BooleanSelectField, InputField } from "@/components/atoms";
import {
  BetLiveOddsPolicySelect,
  BetOddsRestrictionFields,
  BetOnlyFirstBetPolicySelect,
  BetRequiredOutcomeField,
  BetStakeRestrictionFields,
  BetTextRestrictionsFields,
  type BetRestrictionsPaths,
} from "@/components/molecules/BetRestrictionsBlock";
import { FormFieldGrid } from "@/components/ui/form-field-grid";

export interface QualifyBetConditionPaths<T extends FieldValues>
  extends BetRestrictionsPaths<T> {
  contributesToRewardValue: Path<T>;
  allowRetries: Path<T>;
  maxAttempts: Path<T>;
  returnPercentage: Path<T>;
  maxRewardAmount: Path<T>;
  targetStake: Path<T>;
  stakeMin: Path<T>;
  stakeMax: Path<T>;
  oddsMin: Path<T>;
  oddsMax: Path<T>;
  requiredBetOutcome: Path<T>;
  allowLiveOddsChanges: Path<T>;
  onlyFirstBetCounts: Path<T>;
  allowMultipleBets: Path<T>;
  multipleMinSelections: Path<T>;
  multipleMaxSelections: Path<T>;
  multipleMinOddsPerSelection: Path<T>;
  multipleMaxOddsPerSelection: Path<T>;
  betTypeRestrictions: Path<T>;
  selectionRestrictions: Path<T>;
  otherRestrictions: Path<T>;
  multipleSystemType: Path<T>;
}

interface QualifyBetConditionProps<T extends FieldValues> {
  control: Control<T>;
  paths: QualifyBetConditionPaths<T>;
  density?: "default" | "compact";
}

export function QualifyBetCondition<T extends FieldValues>({
  control,
  paths,
  density = "default",
}: QualifyBetConditionProps<T>) {
  const contributesToRewardValue = useWatch({
    control,
    name: paths.contributesToRewardValue,
  });

  const maxAttemptsController = useController({
    control,
    name: paths.maxAttempts,
  });

  const allowRetries = useWatch({
    control,
    name: paths.allowRetries,
  });

  const maxAttempts = useWatch({
    control,
    name: paths.maxAttempts,
  });

  const returnPercentage = useWatch({
    control,
    name: paths.returnPercentage,
  });

  const allowMultipleBets = useWatch({
    control,
    name: paths.allowMultipleBets,
  });

  const maxRewardAmount = useWatch({
    control,
    name: paths.maxRewardAmount,
  });

  const minStake = useWatch({
    control,
    name: paths.stakeMin,
  });

  const optimalStake =
    returnPercentage > 0 && maxRewardAmount > 0
      ? maxRewardAmount / (returnPercentage / 100)
      : undefined;
  const isCompact = density === "compact";
  const fieldSize = isCompact ? "sm" : "md";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;
  const gridDensity = isCompact ? "compact" : "default";

  useEffect(() => {
    if (!allowRetries && maxAttempts !== 1) {
      maxAttemptsController.field.onChange(1);
    }
  }, [allowRetries, maxAttempts, maxAttemptsController.field]);

  return (
    <div className={isCompact ? "space-y-3" : "space-y-4"}>
      <FormFieldGrid density={gridDensity} align={isCompact ? "end" : "start"}>
        <BooleanSelectField<T>
          control={control}
          name={paths.allowRetries}
          label="Reintentos"
          labelClassName={labelClassName}
          options={[
            { value: false, label: "No permitidos" },
            { value: true, label: "Permitidos" },
          ]}
          size={fieldSize}
          onValueChange={(checked) => {
            if (!checked) {
              maxAttemptsController.field.onChange(1);
            }
          }}
        />
        <BetLiveOddsPolicySelect<T>
          path={paths.allowLiveOddsChanges}
          labelClassName={labelClassName}
          size={fieldSize}
        />
        <BetOnlyFirstBetPolicySelect<T>
          path={paths.onlyFirstBetCounts}
          labelClassName={labelClassName}
          size={fieldSize}
        />
        <BooleanSelectField<T>
          control={control}
          name={paths.allowMultipleBets}
          label="Apuestas combinadas"
          labelClassName={labelClassName}
          options={[
            { value: false, label: "No permitidas" },
            { value: true, label: "Permitidas" },
          ]}
          size={fieldSize}
        />
      </FormFieldGrid>

      {!contributesToRewardValue ? (
        <FormFieldGrid
          density={gridDensity}
          align={isCompact ? "end" : "start"}
        >
          <InputField<T>
            control={control}
            name={paths.targetStake}
            label="Stake requerido para cumplir condición (EUR)"
            labelClassName={labelClassName}
            type="number"
            step={1}
            min={0}
            placeholder="50"
            required
            size={fieldSize}
          />
        </FormFieldGrid>
      ) : (
        <div className={isCompact ? "space-y-2" : "space-y-4"}>
          <FormFieldGrid
            density={gridDensity}
            align={isCompact ? "end" : "start"}
          >
            <InputField<T>
              control={control}
              name={paths.returnPercentage}
              label="Porcentaje de retorno sobre stake (%)"
              labelClassName={labelClassName}
              type="number"
              step={0.01}
              min={0}
              max={100}
              placeholder="50"
              required
              size={fieldSize}
            />
            <InputField<T>
              control={control}
              name={paths.maxRewardAmount}
              label="Recompensa máxima obtenible (EUR)"
              labelClassName={labelClassName}
              type="number"
              step={0.01}
              min={0}
              placeholder="50"
              required
              size={fieldSize}
            />
          </FormFieldGrid>

          {optimalStake ? (
            <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs dark:bg-blue-950">
              <p className="font-medium text-blue-900 dark:text-blue-100">
                Stake optimo: EUR{optimalStake.toFixed(2)}
              </p>
              <p className="mt-1 text-blue-700 dark:text-blue-300">
                Apostar por encima de EUR{optimalStake.toFixed(2)} no aumenta la
                recompensa.
              </p>
              {minStake && minStake > optimalStake ? (
                <p className="mt-2 font-medium text-amber-700 dark:text-amber-300">
                  Advertencia: el stake mínimo (EUR{minStake}) es mayor que el
                  stake optimo.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      <div className={isCompact ? "space-y-3" : "space-y-4"}>
        <FormFieldGrid
          density={gridDensity}
          align={isCompact ? "end" : "start"}
        >
          <InputField<T>
            control={control}
            name={paths.maxAttempts}
            label="Numero máximo de intentos"
            labelClassName={labelClassName}
            type="number"
            placeholder="3"
            min={1}
            step={1}
            disabled={!allowRetries}
            size={fieldSize}
          />
          <BetRequiredOutcomeField<T>
            path={paths.requiredBetOutcome}
            density={density}
          />
        </FormFieldGrid>

        {contributesToRewardValue ? (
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

        {allowMultipleBets ? (
          <FormFieldGrid
            density={gridDensity}
            align={isCompact ? "end" : "start"}
          >
            <InputField<T>
              control={control}
              name={paths.multipleMinSelections}
              label="Número mínimo de selecciones en apuestas combinadas"
              labelClassName={labelClassName}
              type="number"
              placeholder="2"
              size={fieldSize}
            />
            <InputField<T>
              control={control}
              name={paths.multipleMaxSelections}
              label="Numero máximo de selecciones en apuestas combinadas"
              labelClassName={labelClassName}
              type="number"
              placeholder="Sin límite"
              size={fieldSize}
            />
            <InputField<T>
              control={control}
              name={paths.multipleMinOddsPerSelection}
              label="Cuota mínima permitida por selección en apuestas combinadas"
              labelClassName={labelClassName}
              type="number"
              step={0.01}
              placeholder="1.20"
              size={fieldSize}
            />
            <InputField<T>
              control={control}
              name={paths.multipleMaxOddsPerSelection}
              label="Cuota máxima permitida por selección en apuestas combinadas"
              labelClassName={labelClassName}
              type="number"
              step={0.01}
              placeholder="Sin límite"
              size={fieldSize}
            />
          </FormFieldGrid>
        ) : null}
      </div>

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
