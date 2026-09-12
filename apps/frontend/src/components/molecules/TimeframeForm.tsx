"use client";

import {
  timeframeModeOptions,
  type AnchorCatalog,
  type AnchorOccurrences,
} from "@matbett/shared";
import { FieldValues, Path, useFormContext } from "react-hook-form";

import { DateTimeField } from "@/components/atoms/DateTimeField";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormFieldGrid } from "@/components/ui/form-field-grid";
import { useTimeframeDependencyNotice } from "@/hooks/domain/timeframes/useTimeframeDependencyNotice";
import { useTimeframeFormLogic } from "@/hooks/domain/timeframes/useTimeframeFormLogic";
import type { PromotionFormData } from "@/types/hooks";

export interface TimeframePaths<T extends FieldValues> {
  mode: Path<T>;
  start: Path<T>;
  end: Path<T>;
  anchorEntityType: Path<T>;
  anchorEntityRefType: Path<T>;
  anchorEntityRef: Path<T>;
  anchorEvent: Path<T>;
  offsetDays: Path<T>;
}

interface TimeframeFormProps<T extends FieldValues> {
  paths: TimeframePaths<T>;
  title?: string;
  forceAbsolute?: boolean; // Para promociones que siempre son absolutas
  hideModeSelector?: boolean; // Ocultar selector de modo y mostrar solo fechas
  anchorCatalog?: AnchorCatalog;
  anchorOccurrences?: AnchorOccurrences;
  dependencySubjectLabel?: string;
  density?: "default" | "compact";
}

export function TimeframeForm<T extends FieldValues = PromotionFormData>({
  paths,
  title = "Tipo de plazo",
  forceAbsolute = false,
  hideModeSelector = false,
  anchorCatalog,
  anchorOccurrences,
  dependencySubjectLabel = "Esta entidad",
  density = "default",
}: TimeframeFormProps<T>) {
  const { control } = useFormContext<T>();
  // Hook centralizado de logica
  const {
    entityType,
    isAbsolute,
    isRelative,
    isPromotion,
    handleModeChange,
    handleEntityTypeChange,
    handleEntityRefChange,
    entityTypeOptions,
    entityOptions,
    eventOptions,
    calculatedAnchorDate,
    calculatedEndDate,
  } = useTimeframeFormLogic<T>(paths, anchorCatalog, anchorOccurrences);
  const dependencyNotice = useTimeframeDependencyNotice(
    control,
    paths,
    anchorCatalog,
    anchorOccurrences,
    dependencySubjectLabel
  );
  const isCompact = density === "compact";
  const fieldSize = isCompact ? "sm" : "md";
  const labelClassName = isCompact
    ? "text-muted-foreground text-[11px] font-medium leading-none"
    : undefined;
  const shellClassName = isCompact
    ? "border-border/40 bg-muted/10 space-y-2 rounded-md border p-3"
    : "border-border/40 bg-muted/20 space-y-4 rounded-md border p-4";
  const gridDensity = isCompact ? "compact" : "default";
  const calculatedDateLabelClassName = isCompact
    ? "text-muted-foreground mb-1 block text-[11px] leading-none font-medium"
    : "text-muted-foreground mb-1 block text-sm font-medium";
  const calculatedDateShellClassName = isCompact
    ? "bg-muted/30 text-muted-foreground flex min-h-8 w-full items-center rounded-md border px-2 py-1.5 text-xs"
    : "bg-muted/30 text-muted-foreground flex min-h-10 w-full items-center rounded-md border px-3 py-2 text-sm";

  // --- RENDER ---
  return (
    <div className={shellClassName}>
      {/* MODO ABSOLUTO - Sin selector de modo (hideModeSelector=true) */}
      {hideModeSelector && (
        <FormFieldGrid
          density={gridDensity}
          align={isCompact ? "end" : "start"}
        >
          <DateTimeField<T>
            name={paths.start}
            label="Fecha de inicio"
            labelClassName={labelClassName}
            size={fieldSize}
            required
          />
          <DateTimeField<T>
            name={paths.end}
            label="Fecha de finalización"
            labelClassName={labelClassName}
            size={fieldSize}
            required
          />
        </FormFieldGrid>
      )}

      {/* MODO ABSOLUTO - Con selector de modo */}
      {!hideModeSelector && (isAbsolute || forceAbsolute) && (
        <FormFieldGrid
          density={gridDensity}
          align={isCompact ? "end" : "start"}
        >
          <SelectField<T>
            name={paths.mode}
            label={title}
            labelClassName={labelClassName}
            options={timeframeModeOptions}
            onValueChange={handleModeChange}
            disabled={forceAbsolute}
            size={fieldSize}
            required
          />
          <DateTimeField<T>
            name={paths.start}
            label="Fecha de inicio"
            labelClassName={labelClassName}
            size={fieldSize}
            required
          />
          <DateTimeField<T>
            name={paths.end}
            label="Fecha de finalización"
            labelClassName={labelClassName}
            size={fieldSize}
            required
          />
        </FormFieldGrid>
      )}

      {/* MODO RELATIVO */}
      {isRelative && !forceAbsolute && !hideModeSelector && (
        <div className={isCompact ? "space-y-2" : "space-y-4"}>
          {/* Fila 1: Configuracion de Anchor */}
          <FormFieldGrid
            density={gridDensity}
            align={isCompact ? "end" : "start"}
          >
            <SelectField<T>
              name={paths.mode}
              label={title}
              labelClassName={labelClassName}
              options={timeframeModeOptions}
              onValueChange={handleModeChange}
              disabled={forceAbsolute}
              size={fieldSize}
              required
            />
            <SelectField<T>
              name={paths.anchorEntityType}
              label="Tipo de entidad"
              labelClassName={labelClassName}
              options={entityTypeOptions}
              onValueChange={handleEntityTypeChange}
              size={fieldSize}
              required
            />
            <SelectField<T>
              name={paths.anchorEntityRef}
              label="Entidad"
              labelClassName={labelClassName}
              options={entityOptions}
              onValueChange={handleEntityRefChange}
              placeholder="Selecciona una entidad"
              disabled={!entityType}
              size={fieldSize}
              required
            />
          </FormFieldGrid>

          {/* Fila 2: Configuracion de Evento y Duracion */}
          <FormFieldGrid
            density={gridDensity}
            align={isCompact ? "end" : "start"}
          >
            <SelectField<T>
              name={paths.anchorEvent}
              label="Evento"
              labelClassName={labelClassName}
              options={eventOptions}
              placeholder="Selecciona un evento"
              disabled={!entityType}
              size={fieldSize}
              required
            />
            <InputField<T>
              name={paths.offsetDays}
              label="Duracion (dias)"
              labelClassName={labelClassName}
              type="number"
              min={1}
              placeholder="Ej: 7"
              disabled={!entityType}
              size={fieldSize}
              required
            />

            {/* Campo Informativo (Read-only) */}
            <div>
              <label className={calculatedDateLabelClassName}>
                Fecha de finalización (calculada)
              </label>
              <div className={calculatedDateShellClassName}>
                {calculatedEndDate ? (
                  calculatedEndDate.toLocaleDateString("es-ES", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                ) : (
                  <span className="text-muted-foreground/70">
                    Se calculara automaticamente
                  </span>
                )}
              </div>
            </div>
          </FormFieldGrid>

          {/* Info Adicional */}
          {calculatedAnchorDate && (
            <div className="border-border/70 bg-muted/30 rounded-md border p-3">
              <p
                className={
                  isCompact
                    ? "text-muted-foreground text-xs"
                    : "text-muted-foreground text-sm"
                }
              >
                <strong>Fecha de referencia:</strong>{" "}
                {calculatedAnchorDate.toLocaleDateString("es-ES", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}

          {dependencyNotice ? (
            <Alert className="border-warning bg-warning/10 text-warning-foreground">
              <AlertDescription>{dependencyNotice}</AlertDescription>
            </Alert>
          ) : null}
        </div>
      )}

      {/* MODO PROMOCION */}
      {isPromotion && !forceAbsolute && !hideModeSelector && (
        <FormFieldGrid
          density={gridDensity}
          align={isCompact ? "end" : "start"}
        >
          <SelectField<T>
            name={paths.mode}
            label={title}
            labelClassName={labelClassName}
            options={timeframeModeOptions}
            onValueChange={handleModeChange}
            disabled={forceAbsolute}
            size={fieldSize}
            required
          />
        </FormFieldGrid>
      )}
    </div>
  );
}
