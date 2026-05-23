"use client";

import { Control, FieldPath, FieldValues } from "react-hook-form";

import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { getFieldVisualState } from "@/utils/fieldVisualState";

import { FormFieldLabel } from "./FormFieldLabel";

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
}

interface SelectFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  // CAMBIO 1: Hacemos control opcional (?)
  // Si no se pasa, FormField (Controller) usará useFormContext internamente
  control?: Control<TFieldValues>;
  name: TName;
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  tooltip?: string; // Texto que aparece en el tooltip al hacer hover sobre el ícono (?)
  options: readonly SelectOption[];
  optionDescriptionMode?: "inline" | "none";
  size?: "sm" | "md" | "lg";
  className?: string;
  containerClassName?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  required?: boolean; // Campo requerido - muestra asterisco y highlight amarillo si vacío
  displayError?: boolean;
}

export function SelectField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control, // Puede ser undefined
  name,
  label,
  labelClassName,
  placeholder,
  tooltip,
  options,
  optionDescriptionMode = "inline",
  size = "lg",
  className,
  containerClassName,
  disabled = false,
  onValueChange,
  required = false,
  displayError = false,
}: SelectFieldProps<TFieldValues, TName>) {
  const sizeClasses = {
    sm: "h-8 min-h-8 px-2 py-0 text-xs",
    md: "h-9 min-h-9 py-0",
    lg: "h-10 min-h-10 py-0",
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
        // Si control es undefined, React Hook Form busca el contexto automáticamente
        control={control}
        name={name}
        render={({ field, fieldState, formState }) => {
          // Calcular estado visual usando función pura
          const visualState = getFieldVisualState(
            field.value,
            required,
            fieldState.error,
            formState.isSubmitted
          );

          return (
            <FormItem className={cn("min-w-0", className)}>
              {label && (
                <FormFieldLabel
                  label={label}
                  required={required}
                  tooltip={tooltip}
                  className={labelClassName}
                />
              )}
              <Select
                onValueChange={(value) => {
                  field.onChange(value);
                  onValueChange?.(value);
                }}
                name={field.name}
                value={field.value ?? ""}
                disabled={disabled}
                required={required}
                aria-label={label}
              >
                <FormControl>
                  <SelectTrigger
                    aria-required={required}
                    data-visual-state={visualState}
                    size={size === "sm" ? "sm" : "default"}
                    className={cn(
                      sizeClasses[size],
                      "bg-background w-full rounded-md"
                    )}
                  >
                    <SelectValue placeholder={placeholder} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {options.map((option) => {
                    const shouldRenderInlineDescription =
                      option.description && optionDescriptionMode === "inline";
                    const textValue = shouldRenderInlineDescription
                      ? option.label
                      : undefined;

                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        disabled={option.disabled}
                        textValue={textValue}
                      >
                        <span className="flex min-w-0 flex-col items-start gap-1">
                          {shouldRenderInlineDescription ? (
                            <SelectItemText>{option.label}</SelectItemText>
                          ) : (
                            <span>{option.label}</span>
                          )}
                          {shouldRenderInlineDescription ? (
                            <span className="text-muted-foreground line-clamp-3 text-xs whitespace-normal">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {displayError && <FormMessage />}
            </FormItem>
          );
        }}
      />
    </div>
  );
}
