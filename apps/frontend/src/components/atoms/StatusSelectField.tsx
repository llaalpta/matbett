"use client";

import { Control, FieldPath, FieldValues } from "react-hook-form";

import { SelectField } from "./SelectField";

type StatusSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
};

type StatusSelectFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  control?: Control<TFieldValues>;
  name: TName;
  label?: string;
  labelClassName?: string;
  placeholder?: string;
  tooltip?: string;
  options: readonly StatusSelectOption[];
  size?: "sm" | "md" | "lg";
  className?: string;
  containerClassName?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  required?: boolean;
  displayError?: boolean;
};

function getBlockedStatusTooltip(options: readonly StatusSelectOption[]) {
  const blockedOptions = options.filter(
    (option) => option.disabled && option.description?.trim()
  );

  if (blockedOptions.length === 0) {
    return undefined;
  }

  return [
    "Estados no disponibles:",
    ...blockedOptions.map(
      (option) => `- ${option.label}: ${option.description?.trim()}`
    ),
  ].join("\n");
}

function getStatusTooltip(
  tooltip: string | undefined,
  blockedStatusTooltip: string | undefined
) {
  if (tooltip && blockedStatusTooltip) {
    return `${tooltip}\n\n${blockedStatusTooltip}`;
  }

  return blockedStatusTooltip ?? tooltip;
}

export function StatusSelectField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  options,
  tooltip,
  ...props
}: StatusSelectFieldProps<TFieldValues, TName>) {
  const blockedStatusTooltip = getBlockedStatusTooltip(options);

  return (
    <SelectField<TFieldValues, TName>
      {...props}
      tooltip={getStatusTooltip(tooltip, blockedStatusTooltip)}
      options={options}
      optionDescriptionMode="none"
    />
  );
}
