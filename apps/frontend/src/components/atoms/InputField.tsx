"use client";

import { useEffect, useRef, useState } from "react";
import {
  Control,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
} from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getFieldVisualState } from "@/utils/fieldVisualState";

import { FormFieldLabel } from "./FormFieldLabel";

const normalizeNumericInputText = (rawValue: string) => {
  const decimalNormalizedValue = rawValue.replace(",", ".");

  if (
    decimalNormalizedValue.length > 1 &&
    decimalNormalizedValue.startsWith("0") &&
    decimalNormalizedValue[1] !== "."
  ) {
    return decimalNormalizedValue.replace(/^0+(?=\d)/, "");
  }

  return decimalNormalizedValue;
};

const isIntermediateNumericText = (value: string) =>
  value === "-" || value === "." || value === "-.";

const toNumericInputValue = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? String(value) : "";

const parseNumericInputValue = (value: string) => {
  if (value.trim() === "" || isIntermediateNumericText(value)) {
    return undefined;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue) ? parsedValue : undefined;
};

interface InputFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  // Configuración del Formulario
  control?: Control<TFieldValues>;
  name: TName;

  // Contenido y Etiquetas
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  description?: string;
  tooltip?: string;

  // Configuración del Input
  type?: "text" | "email" | "number" | "password" | "url";
  autoComplete?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md";
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean; // Activa lógica visual de "warning"

  // Estilos
  className?: string; // Aplica al contenedor intermedio (FormItem)
  containerClassName?: string; // Aplica al contenedor exterior (div)
  inputClassName?: string; // Aplica directamente al <input> HTML

  // Valores Numéricos
  min?: number;
  max?: number;
  step?: number | "any";
  treatZeroAsEmpty?: boolean;

  // Eventos
  onValueChange?: (value: number | undefined | string) => void;

  // Visual
  displayError?: boolean;
}

type NumericInputControlProps<TFieldValues extends FieldValues> = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "data-slot"?: string;
  field: ControllerRenderProps<TFieldValues>;
  autoComplete: string;
  placeholder?: string;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  visualState: ReturnType<typeof getFieldVisualState>;
  min?: number;
  max?: number;
  step?: number | "any";
  variantClassName: string;
  sizeClassName: string;
  inputClassName?: string;
  onValueChange?: (value: number | undefined | string) => void;
};

function NumericInputControl<TFieldValues extends FieldValues>({
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "data-slot": dataSlot,
  field,
  autoComplete,
  placeholder,
  disabled,
  readOnly,
  required,
  visualState,
  min,
  max,
  step,
  variantClassName,
  sizeClassName,
  inputClassName,
  onValueChange,
}: NumericInputControlProps<TFieldValues>) {
  const [displayValue, setDisplayValue] = useState(() =>
    toNumericInputValue(field.value)
  );
  const [isFocused, setIsFocused] = useState(false);
  const shouldKeepFocusSelectionRef = useRef(false);

  useEffect(() => {
    if (isFocused) {
      return;
    }

    setDisplayValue(toNumericInputValue(field.value));
  }, [field.value, isFocused]);

  const commitNumericText = (rawValue: string) => {
    const normalizedValue = normalizeNumericInputText(rawValue);
    const parsedValue = parseNumericInputValue(normalizedValue);

    if (parsedValue === undefined) {
      setDisplayValue(normalizedValue);
      field.onChange(undefined);
      onValueChange?.(undefined);
      return;
    }

    if (min !== undefined && parsedValue < min) {
      const minValue = String(min);

      setDisplayValue(minValue);
      field.onChange(min);
      onValueChange?.(min);
      return;
    }

    if (max !== undefined && parsedValue > max) {
      const maxValue = String(max);

      setDisplayValue(maxValue);
      field.onChange(max);
      onValueChange?.(max);
      return;
    }

    setDisplayValue(normalizedValue);
    field.onChange(parsedValue);
    onValueChange?.(parsedValue);
  };

  return (
    <Input
      id={id}
      data-slot={dataSlot}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      name={field.name}
      ref={field.ref}
      type="text"
      inputMode="decimal"
      autoComplete={autoComplete}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      aria-readonly={readOnly}
      required={required}
      aria-required={required}
      data-visual-state={visualState}
      min={min}
      max={max}
      step={step}
      className={cn(
        variantClassName,
        sizeClassName,
        "focus-visible:ring-ring transition-colors",
        readOnly ? "bg-muted/30" : undefined,
        inputClassName
      )}
      value={displayValue}
      onChange={(event) => commitNumericText(event.target.value)}
      onBlur={() => {
        setIsFocused(false);
        shouldKeepFocusSelectionRef.current = false;
        field.onBlur();

        const parsedValue = parseNumericInputValue(displayValue);

        if (parsedValue === undefined && displayValue !== "") {
          setDisplayValue("");
          return;
        }

        if (parsedValue !== undefined) {
          setDisplayValue(String(parsedValue));
        }
      }}
      onFocus={(event) => {
        setIsFocused(true);
        shouldKeepFocusSelectionRef.current = true;
        event.target.select();
      }}
      onMouseUp={(event) => {
        if (!shouldKeepFocusSelectionRef.current) {
          return;
        }

        event.preventDefault();
        event.currentTarget.select();
        shouldKeepFocusSelectionRef.current = false;
      }}
    />
  );
}

export function InputField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  labelClassName,
  placeholder,
  description,
  tooltip,
  type = "text",
  autoComplete = "off",
  variant = "default",
  size = "md",
  className,
  containerClassName,
  inputClassName, // Nueva prop para estilos específicos del input
  disabled = false,
  readOnly = false,
  min,
  max,
  step,
  treatZeroAsEmpty = false,
  onValueChange,
  required = false,
  displayError = false,
}: InputFieldProps<TFieldValues, TName>) {
  const variantClasses = {
    default: "border-input bg-background",
    outline: "border-border bg-background",
    ghost: "border-transparent bg-background",
  };
  const sizeClasses = {
    sm: "h-8 px-2 text-xs",
    md: "h-10",
  };

  return (
    <div
      className={cn(
        "min-w-0",
        size === "sm" ? "space-y-1" : "space-y-2",
        containerClassName
      )}
    >
      <FormField
        control={control}
        name={name}
        render={({ field, fieldState, formState }) => {
          // 1. Calcular estado visual (Default | Warning | Error)
          const visualState = getFieldVisualState(
            treatZeroAsEmpty && field.value === 0 ? undefined : field.value,
            required,
            fieldState.error,
            formState.isSubmitted
          );

          return (
            <FormItem className={cn("min-w-0", className)}>
              {/* 2. Label reutilizable con Tooltip y Asterisco */}
              {label && (
                <FormFieldLabel
                  label={label}
                  required={required}
                  tooltip={tooltip}
                  className={labelClassName}
                />
              )}

              <FormControl>
                {type === "number" ? (
                  <NumericInputControl
                    field={field}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    required={required}
                    visualState={visualState}
                    min={min}
                    max={max}
                    step={step}
                    variantClassName={variantClasses[variant]}
                    sizeClassName={sizeClasses[size]}
                    inputClassName={inputClassName}
                    onValueChange={onValueChange}
                  />
                ) : (
                  <Input
                    {...field}
                    type={type}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-readonly={readOnly}
                    required={required}
                    aria-required={required}
                    // 3. Inyección de estado visual para CSS
                    data-visual-state={visualState}
                    // 4. Composición de clases (Variante + Custom)
                    className={cn(
                      variantClasses[variant],
                      sizeClasses[size],
                      "focus-visible:ring-ring transition-colors",
                      readOnly ? "bg-muted/30" : undefined,
                      inputClassName
                    )}
                    // 5. Manejo seguro de valores (null/undefined -> "")
                    value={field.value ?? ""}
                    // 6. Manejo inteligente de onChange
                    onChange={(e) => {
                      const rawValue = e.target.value;

                      field.onChange(rawValue);
                      onValueChange?.(rawValue);
                    }}
                  />
                )}
              </FormControl>

              {description && <FormDescription>{description}</FormDescription>}
              {displayError && <FormMessage />}
            </FormItem>
          );
        }}
      />
    </div>
  );
}
