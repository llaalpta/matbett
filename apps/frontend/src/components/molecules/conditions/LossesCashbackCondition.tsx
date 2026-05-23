"use client";

import { cashbackCalculationMethodOptions } from "@matbett/shared";
import { Control, FieldValues, Path, useWatch } from "react-hook-form";

import {
  BooleanSelectField,
  CheckboxField,
  InputField,
  SelectField,
} from "@/components/atoms";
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

export interface LossesCashbackConditionPaths<T extends FieldValues>
  extends BetRestrictionsPaths<T> {
  cashbackPercentage: Path<T>;
  maxCashbackAmount: Path<T>;
  calculationMethod: Path<T>;
  calculationPeriod: Path<T>;
  returnedBetsCountForCashback: Path<T>;
  cashoutBetsCountForCashback: Path<T>;
  countOnlySettledBets: Path<T>;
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
}

interface LossesCashbackConditionProps<T extends FieldValues> {
  control: Control<T>;
  paths: LossesCashbackConditionPaths<T>;
  density?: "default" | "compact";
}

export function LossesCashbackCondition<T extends FieldValues>({
  control,
  paths,
  density = "default",
}: LossesCashbackConditionProps<T>) {
  const allowMultipleBets = useWatch({
    control,
    name: paths.allowMultipleBets,
  });
  const isCompact = density === "compact";
  const fieldSize = isCompact ? "sm" : "md";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;
  const gridDensity = isCompact ? "compact" : "default";

  return (
    <div className={isCompact ? "space-y-3" : "space-y-4"}>
      <FormFieldGrid density={gridDensity} align={isCompact ? "end" : "start"}>
        <CheckboxField<T>
          control={control}
          name={paths.countOnlySettledBets}
          label="Sólo cuentan para cashback las apuestas liquidadas"
          className={isCompact ? "h-8 px-2 text-xs" : undefined}
          labelClassName={labelClassName}
        />
        <CheckboxField<T>
          control={control}
          name={paths.returnedBetsCountForCashback}
          label="Las apuestas devueltas cuentan para cashback"
          className={isCompact ? "h-8 px-2 text-xs" : undefined}
          labelClassName={labelClassName}
        />
        <CheckboxField<T>
          control={control}
          name={paths.cashoutBetsCountForCashback}
          label="Las apuestas con cashout cuentan para cashback"
          className={isCompact ? "h-8 px-2 text-xs" : undefined}
          labelClassName={labelClassName}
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

      <FormFieldGrid density={gridDensity} align={isCompact ? "end" : "start"}>
        <InputField<T>
          control={control}
          name={paths.cashbackPercentage}
          label="Porcentaje de cashback aplicado (%)"
          labelClassName={labelClassName}
          type="number"
          placeholder="100"
          min={0}
          max={100}
          step={1}
          tooltip="Porcentaje entero (0-100) aplicado sobre la base de calculo seleccionada."
          required
          size={fieldSize}
        />
        <InputField<T>
          control={control}
          name={paths.maxCashbackAmount}
          label="Cashback máximo obtenible (EUR)"
          labelClassName={labelClassName}
          type="number"
          placeholder="50"
          required
          size={fieldSize}
        />
      </FormFieldGrid>

      <FormFieldGrid density={gridDensity} align={isCompact ? "end" : "start"}>
        <SelectField<T>
          control={control}
          name={paths.calculationMethod}
          label="Base de calculo del cashback"
          labelClassName={labelClassName}
          tooltip="Define sobre que importe se aplica el porcentaje de cashback."
          options={cashbackCalculationMethodOptions}
          required
          size={fieldSize}
        />
        <InputField<T>
          control={control}
          name={paths.calculationPeriod}
          label="Periodo de calculo de perdidas"
          labelClassName={labelClassName}
          placeholder="Ej: fin de semana, lunes a viernes"
          size={fieldSize}
        />
      </FormFieldGrid>

      <BetStakeRestrictionFields<T>
        paths={{
          stakeMin: paths.stakeMin,
          stakeMax: paths.stakeMax,
        }}
        density={density}
      />
      <BetOddsRestrictionFields<T>
        paths={{
          oddsMin: paths.oddsMin,
          oddsMax: paths.oddsMax,
        }}
        density={density}
      />
      <BetRequiredOutcomeField<T>
        path={paths.requiredBetOutcome}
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
