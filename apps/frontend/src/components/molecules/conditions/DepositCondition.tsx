"use client";

import { Control, FieldValues, Path, useWatch } from "react-hook-form";

import {
  BooleanSelectField,
  InputField,
  TextareaField,
} from "@/components/atoms";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
export interface DepositConditionPaths<T extends FieldValues> {
  contributesToRewardValue: Path<T>;
  bonusPercentage: Path<T>;
  maxBonusAmount: Path<T>;
  minAmount: Path<T>;
  maxAmount: Path<T>;
  targetAmount: Path<T>;
  depositCode: Path<T>;
  firstDepositOnly: Path<T>;
  otherRestrictions: Path<T>;
}

interface DepositConditionProps<T extends FieldValues> {
  control: Control<T>;
  paths: DepositConditionPaths<T>;
  readOnly?: boolean;
  density?: "default" | "compact";
}

export function DepositCondition<T extends FieldValues>({
  control,
  paths,
  readOnly = false,
  density = "default",
}: DepositConditionProps<T>) {
  // Watchers
  const contributesToRewardValue = useWatch({
    control,
    name: paths.contributesToRewardValue,
  });

  const bonusPercentage = useWatch({
    control,
    name: paths.bonusPercentage,
  });

  const maxBonusAmount = useWatch({
    control,
    name: paths.maxBonusAmount,
  });

  const minAmount = useWatch({
    control,
    name: paths.minAmount,
  });
  const isCompact = density === "compact";
  const fieldSize = isCompact ? "sm" : "md";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;
  const gridDensity = isCompact ? "compact" : "default";

  return (
    <div className={isCompact ? "space-y-3" : "space-y-4"}>
      <fieldset
        disabled={readOnly}
        className={isCompact ? "space-y-3" : "space-y-4"}
      >
        {/* Campos segun tipo de valor */}
        {!contributesToRewardValue ? (
          /* VALOR FIJO */
          <div className={isCompact ? "space-y-2" : "space-y-4"}>
            <h4 className="text-muted-foreground text-xs font-semibold">
              Configuración de depósito (Valor fijado en la promoción)
            </h4>
            <FormFieldGrid
              density={gridDensity}
              align={isCompact ? "end" : "start"}
            >
              <InputField<T>
                control={control}
                name={paths.targetAmount}
                label="Importe de deposito requerido (EUR)"
                labelClassName={labelClassName}
                type="number"
                step={0.01}
                placeholder="50"
                min={0}
                tooltip="Importe exacto que debe depositar el usuario para calificar"
                required
                size={fieldSize}
              />
            </FormFieldGrid>
          </div>
        ) : (
          /* VALOR CALCULADO */
          <div className={isCompact ? "space-y-2" : "space-y-4"}>
            <h4 className="text-muted-foreground text-xs font-semibold">
              Configuración de depósito (Valor calculado)
            </h4>

            {/* Restricciones de deposito */}
            <FormFieldGrid
              density={gridDensity}
              align={isCompact ? "end" : "start"}
            >
              <InputField<T>
                control={control}
                name={paths.minAmount}
                label="Importe mínimo de depósito (EUR)"
                labelClassName={labelClassName}
                type="number"
                step={0.01}
                placeholder="20"
                min={0}
                tooltip="Importe mínimo de depósito para calificar"
                required
                size={fieldSize}
              />
              <InputField<T>
                control={control}
                name={paths.maxAmount}
                label="Importe máximo de depósito (EUR)"
                labelClassName={labelClassName}
                type="number"
                step={0.01}
                placeholder="Sin límite"
                min={0}
                tooltip="Límite opcional de depósito (dejar vacío si no hay límite)"
                size={fieldSize}
              />
            </FormFieldGrid>

            {/* Calculo del bonus */}
            <FormFieldGrid
              density={gridDensity}
              align={isCompact ? "end" : "start"}
            >
              <InputField<T>
                control={control}
                name={paths.bonusPercentage}
                label="Porcentaje de bonus sobre deposito (%)"
                labelClassName={labelClassName}
                type="number"
                step={0.01}
                placeholder="100"
                min={0}
                max={500}
                tooltip="% del deposito que se devuelve como bonus (ej: 100% = igual al deposito)"
                required
                size={fieldSize}
              />
              <InputField<T>
                control={control}
                name={paths.maxBonusAmount}
                label="Bonus máximo obtenible (EUR)"
                labelClassName={labelClassName}
                type="number"
                step={0.01}
                placeholder="50"
                min={0}
                tooltip="Límite máximo del bonus generado"
                required
                size={fieldSize}
              />
            </FormFieldGrid>

            {/* Warning de deposito optimo */}
            {bonusPercentage > 0 && maxBonusAmount > 0 && (
              <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs dark:bg-blue-950">
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  Deposito optimo: EUR
                  {(maxBonusAmount / (bonusPercentage / 100)).toFixed(2)}
                </p>
                <p className="mt-1 text-blue-700 dark:text-blue-300">
                  Con {bonusPercentage}% de bonus y máximo de EUR
                  {maxBonusAmount}, depositar mas de EUR
                  {(maxBonusAmount / (bonusPercentage / 100)).toFixed(2)} no
                  aumentara el bonus.
                </p>
                {minAmount &&
                  minAmount > maxBonusAmount / (bonusPercentage / 100) && (
                    <p className="mt-2 font-medium text-amber-700 dark:text-amber-300">
                      Advertencia: El depósito mínimo (EUR{minAmount}) es mayor
                      que el depósito óptimo.
                    </p>
                  )}
              </div>
            )}
          </div>
        )}

        {/* Campos comunes (siempre visibles) */}
        <div className={isCompact ? "space-y-2" : "space-y-4"}>
          <h4 className="text-muted-foreground text-xs font-semibold">
            Configuración adicional
          </h4>
          <FormFieldGrid
            density={gridDensity}
            align={isCompact ? "end" : "start"}
          >
            <InputField<T>
              control={control}
              name={paths.depositCode}
              label="Código promocional de depósito"
              labelClassName={labelClassName}
              placeholder="WELCOME50"
              tooltip="Código promocional opcional que debe usar el usuario"
              size={fieldSize}
            />

            <BooleanSelectField<T>
              control={control}
              name={paths.firstDepositOnly}
              label="Depósito válido"
              labelClassName={labelClassName}
              options={[
                { value: true, label: "Solo primer depósito" },
                { value: false, label: "Cualquier depósito elegible" },
              ]}
              size={fieldSize}
            />
          </FormFieldGrid>
        </div>

        <TextareaField<T>
          control={control}
          name={paths.otherRestrictions}
          label="Otras restricciones"
          labelClassName={labelClassName}
          placeholder="Ej: Solo nuevos usuarios, excluir ciertos juegos, etc."
          rows={2}
          size={fieldSize}
          tooltip="Restricciones adicionales no cubiertas por los campos especificos"
        />
      </fieldset>
    </div>
  );
}
