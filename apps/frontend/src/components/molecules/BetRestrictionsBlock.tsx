"use client";

import { requiredBetOutcomeOptions } from "@matbett/shared";
import { FieldValues, Path, useFormContext } from "react-hook-form";

import {
  BooleanSelectField,
  InputField,
  SelectField,
  TextareaField,
} from "@/components/atoms";
import { FormFieldGrid } from "@/components/ui/form-field-grid";

type RestrictionsDensity = "default" | "compact";

const liveOddsPolicyOptions = [
  { value: false, label: "No permitidos" },
  { value: true, label: "Permitidos" },
] as const;

const onlyFirstBetPolicyOptions = [
  { value: false, label: "Cuentan varias apuestas si cumplen" },
  { value: true, label: "Solo cuenta la primera apuesta" },
] as const;

const multipleBetsPolicyOptions = [
  { value: false, label: "No permitidas" },
  { value: true, label: "Permitidas" },
] as const;

export interface BetRestrictionsPaths<T extends FieldValues> {
  stakeMin?: Path<T>;
  stakeMax?: Path<T>;
  oddsMin?: Path<T>;
  oddsMax?: Path<T>;
  requiredBetOutcome?: Path<T>;
  allowLiveOddsChanges?: Path<T>;
  onlyFirstBetCounts?: Path<T>;
  allowMultipleBets?: Path<T>;
  multipleMinSelections?: Path<T>;
  multipleMaxSelections?: Path<T>;
  multipleMinOddsPerSelection?: Path<T>;
  multipleMaxOddsPerSelection?: Path<T>;
  betTypeRestrictions?: Path<T>;
  selectionRestrictions?: Path<T>;
  otherRestrictions?: Path<T>;
}

interface BetStakeRestrictionFieldsProps<T extends FieldValues> {
  paths: Pick<BetRestrictionsPaths<T>, "stakeMin" | "stakeMax">;
  density?: RestrictionsDensity;
}

export function BetStakeRestrictionFields<T extends FieldValues>({
  paths,
  density = "default",
}: BetStakeRestrictionFieldsProps<T>) {
  if (!paths.stakeMin && !paths.stakeMax) {
    return null;
  }

  const isCompact = density === "compact";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;

  return (
    <FormFieldGrid
      density={isCompact ? "compact" : "default"}
      align={isCompact ? "end" : "start"}
    >
      {paths.stakeMin ? (
        <InputField<T>
          name={paths.stakeMin}
          label="Stake mínimo permitido (€)"
          labelClassName={labelClassName}
          type="number"
          step={1}
          placeholder="10"
          size={isCompact ? "sm" : "md"}
        />
      ) : null}
      {paths.stakeMax ? (
        <InputField<T>
          name={paths.stakeMax}
          label="Stake máximo permitido (€)"
          labelClassName={labelClassName}
          type="number"
          step={1}
          placeholder="Sin límite"
          size={isCompact ? "sm" : "md"}
        />
      ) : null}
    </FormFieldGrid>
  );
}

interface BetOddsRestrictionFieldsProps<T extends FieldValues> {
  paths: Pick<BetRestrictionsPaths<T>, "oddsMin" | "oddsMax">;
  density?: RestrictionsDensity;
}

export function BetOddsRestrictionFields<T extends FieldValues>({
  paths,
  density = "default",
}: BetOddsRestrictionFieldsProps<T>) {
  if (!paths.oddsMin && !paths.oddsMax) {
    return null;
  }

  const isCompact = density === "compact";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;

  return (
    <FormFieldGrid
      density={isCompact ? "compact" : "default"}
      align={isCompact ? "end" : "start"}
    >
      {paths.oddsMin ? (
        <InputField<T>
          name={paths.oddsMin}
          label="Cuota mínima requerida"
          labelClassName={labelClassName}
          type="number"
          step={0.01}
          placeholder="1.50"
          size={isCompact ? "sm" : "md"}
        />
      ) : null}
      {paths.oddsMax ? (
        <InputField<T>
          name={paths.oddsMax}
          label="Cuota máxima permitida"
          labelClassName={labelClassName}
          type="number"
          step={0.01}
          placeholder="Sin límite"
          size={isCompact ? "sm" : "md"}
        />
      ) : null}
    </FormFieldGrid>
  );
}

interface BetRequiredOutcomeFieldProps<T extends FieldValues> {
  path?: Path<T>;
  density?: RestrictionsDensity;
}

export function BetRequiredOutcomeField<T extends FieldValues>({
  path,
  density = "default",
}: BetRequiredOutcomeFieldProps<T>) {
  if (!path) {
    return null;
  }

  const isCompact = density === "compact";

  return (
    <SelectField<T>
      name={path}
      label="Resultado de apuesta requerido"
      labelClassName={
        isCompact
          ? "text-muted-foreground text-[11px] font-medium leading-none"
          : undefined
      }
      options={requiredBetOutcomeOptions}
      size={isCompact ? "sm" : "md"}
    />
  );
}

interface BetLiveOddsPolicySelectProps<T extends FieldValues> {
  path?: Path<T>;
  labelClassName?: string;
  size?: "sm" | "md" | "lg";
}

export function BetLiveOddsPolicySelect<T extends FieldValues>({
  path,
  labelClassName,
  size = "md",
}: BetLiveOddsPolicySelectProps<T>) {
  if (!path) {
    return null;
  }

  return (
    <BooleanSelectField<T>
      name={path}
      label="Cambios de cuota en vivo"
      options={liveOddsPolicyOptions}
      labelClassName={labelClassName}
      size={size}
    />
  );
}

interface BetOnlyFirstBetPolicySelectProps<T extends FieldValues> {
  path?: Path<T>;
  label?: string;
  labelClassName?: string;
  size?: "sm" | "md" | "lg";
}

export function BetOnlyFirstBetPolicySelect<T extends FieldValues>({
  path,
  label = "Primera apuesta por evento",
  labelClassName,
  size = "md",
}: BetOnlyFirstBetPolicySelectProps<T>) {
  if (!path) {
    return null;
  }

  return (
    <BooleanSelectField<T>
      name={path}
      label={label}
      options={onlyFirstBetPolicyOptions}
      labelClassName={labelClassName}
      size={size}
    />
  );
}

interface BetMultipleBetsFieldsProps<T extends FieldValues> {
  paths: Pick<
    BetRestrictionsPaths<T>,
    | "allowMultipleBets"
    | "multipleMinSelections"
    | "multipleMaxSelections"
    | "multipleMinOddsPerSelection"
    | "multipleMaxOddsPerSelection"
  >;
  density?: RestrictionsDensity;
}

export function BetMultipleBetsFields<T extends FieldValues>({
  paths,
  density = "default",
}: BetMultipleBetsFieldsProps<T>) {
  const { watch } = useFormContext<T>();
  const allowMultiple = paths.allowMultipleBets
    ? Boolean(watch(paths.allowMultipleBets))
    : false;

  const isCompact = density === "compact";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;

  if (!paths.allowMultipleBets) {
    return null;
  }

  return (
    <div className={isCompact ? "space-y-2" : "space-y-4"}>
      <BooleanSelectField<T>
        name={paths.allowMultipleBets}
        label="Apuestas combinadas"
        options={multipleBetsPolicyOptions}
        size={isCompact ? "sm" : "md"}
        labelClassName={labelClassName}
      />

      {allowMultiple ? (
        <div className={isCompact ? "space-y-2" : "space-y-4"}>
          <FormFieldGrid
            density={isCompact ? "compact" : "default"}
            align={isCompact ? "end" : "start"}
          >
            {paths.multipleMinSelections ? (
              <InputField<T>
                name={paths.multipleMinSelections}
                label="Número mínimo de selecciones en apuestas combinadas"
                labelClassName={labelClassName}
                type="number"
                placeholder="2"
                size={isCompact ? "sm" : "md"}
              />
            ) : null}
            {paths.multipleMaxSelections ? (
              <InputField<T>
                name={paths.multipleMaxSelections}
                label="Número máximo de selecciones en apuestas combinadas"
                labelClassName={labelClassName}
                type="number"
                placeholder="Sin límite"
                size={isCompact ? "sm" : "md"}
              />
            ) : null}
          </FormFieldGrid>

          {paths.multipleMinOddsPerSelection ||
          paths.multipleMaxOddsPerSelection ? (
            <FormFieldGrid
              density={isCompact ? "compact" : "default"}
              align={isCompact ? "end" : "start"}
            >
              {paths.multipleMinOddsPerSelection ? (
                <InputField<T>
                  name={paths.multipleMinOddsPerSelection}
                  label="Cuota mínima permitida por selección"
                  labelClassName={labelClassName}
                  type="number"
                  step={0.01}
                  placeholder="1.20"
                  size={isCompact ? "sm" : "md"}
                />
              ) : null}
              {paths.multipleMaxOddsPerSelection ? (
                <InputField<T>
                  name={paths.multipleMaxOddsPerSelection}
                  label="Cuota máxima permitida por selección"
                  labelClassName={labelClassName}
                  type="number"
                  step={0.01}
                  placeholder="Sin límite"
                  size={isCompact ? "sm" : "md"}
                />
              ) : null}
            </FormFieldGrid>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface BetTextRestrictionsFieldsProps<T extends FieldValues> {
  paths: Pick<
    BetRestrictionsPaths<T>,
    "betTypeRestrictions" | "selectionRestrictions" | "otherRestrictions"
  >;
  density?: RestrictionsDensity;
}

export function BetTextRestrictionsFields<T extends FieldValues>({
  paths,
  density = "default",
}: BetTextRestrictionsFieldsProps<T>) {
  if (
    !paths.betTypeRestrictions &&
    !paths.selectionRestrictions &&
    !paths.otherRestrictions
  ) {
    return null;
  }

  const isCompact = density === "compact";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;

  return (
    <div
      className={
        isCompact ? "grid grid-cols-1 gap-2 lg:grid-cols-3" : "space-y-4"
      }
    >
      {paths.betTypeRestrictions ? (
        <TextareaField<T>
          name={paths.betTypeRestrictions}
          label="Restricciones de tipo de apuesta"
          labelClassName={labelClassName}
          placeholder="Ej: Sólo apuestas simples o combinadas; no sistema."
          rows={isCompact ? 2 : 3}
          size={isCompact ? "sm" : "md"}
        />
      ) : null}

      {paths.selectionRestrictions ? (
        <TextareaField<T>
          name={paths.selectionRestrictions}
          label="Restricciones de eventos, mercados o selección"
          labelClassName={labelClassName}
          placeholder="Ej: Sólo futbol; excluir mercados especiales."
          rows={isCompact ? 2 : 3}
          size={isCompact ? "sm" : "md"}
        />
      ) : null}

      {paths.otherRestrictions ? (
        <TextareaField<T>
          name={paths.otherRestrictions}
          label="Otras restricciones"
          labelClassName={labelClassName}
          placeholder="Ej: No combinable con otras promos; sólo por app; validez limitada."
          rows={isCompact ? 2 : 3}
          size={isCompact ? "sm" : "md"}
        />
      ) : null}
    </div>
  );
}
