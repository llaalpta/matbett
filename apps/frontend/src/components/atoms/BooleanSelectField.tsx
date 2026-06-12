"use client";

import { Control, FieldPath, FieldValues } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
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

type BooleanSelectOption = {
  value: boolean;
  label: string;
  description?: string;
};

interface BooleanSelectFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  control?: Control<TFieldValues>;
  name: TName;
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  tooltip?: string;
  options: readonly BooleanSelectOption[];
  size?: "sm" | "md" | "lg";
  className?: string;
  containerClassName?: string;
  disabled?: boolean;
  onValueChange?: (value: boolean) => void;
  required?: boolean;
  displayError?: boolean;
}

const booleanToSelectValue = (value: unknown): string =>
  value === true ? "true" : value === false ? "false" : "";

export function BooleanSelectField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  labelClassName,
  placeholder,
  tooltip,
  options,
  size = "lg",
  className,
  containerClassName,
  disabled = false,
  onValueChange,
  required = false,
  displayError = false,
}: BooleanSelectFieldProps<TFieldValues, TName>) {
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
        control={control}
        name={name}
        render={({ field, fieldState, formState }) => {
          const visualState = getFieldVisualState(
            field.value,
            required,
            fieldState.error,
            formState.isSubmitted
          );

          return (
            <FormItem className={className}>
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
                  const nextValue = value === "true";
                  field.onChange(nextValue);
                  onValueChange?.(nextValue);
                }}
                name={field.name}
                value={booleanToSelectValue(field.value)}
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
                  {options.map((option) => (
                    <SelectItem
                      key={String(option.value)}
                      value={String(option.value)}
                      textValue={option.description ? option.label : undefined}
                    >
                      <span className="flex min-w-0 flex-col items-start gap-1">
                        {option.description ? (
                          <SelectItemText>{option.label}</SelectItemText>
                        ) : (
                          <span>{option.label}</span>
                        )}
                        {option.description ? (
                          <span className="text-muted-foreground line-clamp-3 text-xs whitespace-normal">
                            {option.description}
                          </span>
                        ) : null}
                      </span>
                    </SelectItem>
                  ))}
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
