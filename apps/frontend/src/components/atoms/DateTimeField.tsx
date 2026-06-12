"use client";

import { CalendarIcon } from "@radix-ui/react-icons";
import { format } from "date-fns";
import { Control, FieldPath, FieldValues } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { getFieldVisualState } from "@/utils/fieldVisualState";

import { FormFieldLabel } from "./FormFieldLabel";

interface DateTimeFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  control?: Control<TFieldValues>;
  name: TName;
  label?: string;
  labelClassName?: string;
  tooltip?: string;
  className?: string;
  containerClassName?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  required?: boolean;
  displayError?: boolean;
}

export function DateTimeField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  labelClassName,
  tooltip,
  className,
  containerClassName,
  size = "md",
  disabled = false,
  required = false,
  displayError = false,
}: DateTimeFieldProps<TFieldValues, TName>) {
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
          // Handle potential raw values (string) or Date objects safely
          const rawValue: unknown = field.value;
          const parsedDate =
            rawValue instanceof Date
              ? rawValue
              : typeof rawValue === "string" && rawValue
                ? new Date(rawValue)
                : undefined;

          const validFieldDate =
            parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : undefined;

          function handleDateSelect(date: Date | undefined) {
            if (date) {
              field.onChange(date);
            }
          }

          function handleTimeChange(type: "hour" | "minute", value: string) {
            const currentDate = validFieldDate || new Date();
            const newDate = new Date(currentDate.getTime());

            if (type === "hour") {
              const hour = parseInt(value, 10);
              newDate.setHours(hour);
            } else if (type === "minute") {
              newDate.setMinutes(parseInt(value, 10));
            }

            field.onChange(newDate);
          }

          // Calcular estado visual
          const visualState = getFieldVisualState(
            validFieldDate,
            required,
            fieldState.error,
            formState.isSubmitted
          );

          return (
            <FormItem
              className={cn("min-w-0", className, disabled && "opacity-50")}
            >
              {label && (
                <FormFieldLabel
                  label={label}
                  required={required}
                  tooltip={tooltip}
                  className={labelClassName}
                />
              )}
              <Popover>
                <PopoverTrigger asChild disabled={disabled}>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      disabled={disabled}
                      data-visual-state={visualState}
                      className={cn(
                        "w-full max-w-full min-w-0 justify-start overflow-hidden text-left font-normal transition-colors",
                        size === "sm" ? "h-8 px-2 text-xs" : "pl-3 text-sm",
                        !validFieldDate && "text-muted-foreground/50",
                        // Aplicar estilos warning/error al botón trigger
                        visualState === "warning" &&
                          "border-warning bg-warning/20 hover:bg-warning/30",
                        visualState === "error" &&
                          "border-destructive bg-destructive/20 hover:bg-destructive/30"
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {validFieldDate
                          ? format(validFieldDate, "MM/dd/yyyy HH:mm")
                          : "MM/DD/AAAA HH:mm"}
                      </span>
                      <CalendarIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <div className="sm:flex">
                    <Calendar
                      mode="single"
                      selected={validFieldDate}
                      onSelect={handleDateSelect}
                      autoFocus
                    />
                    <div className="flex flex-col divide-y sm:h-[300px] sm:flex-row sm:divide-x sm:divide-y-0">
                      <ScrollArea className="w-64 sm:w-auto">
                        <div className="flex p-2 sm:flex-col">
                          {Array.from({ length: 24 }, (_, i) => i)
                            .reverse()
                            .map((hour) => (
                              <Button
                                key={hour}
                                size="icon"
                                variant={
                                  validFieldDate &&
                                  validFieldDate.getHours() === hour
                                    ? "default"
                                    : "ghost"
                                }
                                className="aspect-square shrink-0 sm:w-full"
                                onClick={() =>
                                  handleTimeChange("hour", hour.toString())
                                }
                              >
                                {hour}
                              </Button>
                            ))}
                        </div>
                        <ScrollBar
                          orientation="horizontal"
                          className="sm:hidden"
                        />
                      </ScrollArea>
                      <ScrollArea className="w-64 sm:w-auto">
                        <div className="flex p-2 sm:flex-col">
                          {Array.from({ length: 12 }, (_, i) => i * 5).map(
                            (minute) => (
                              <Button
                                key={minute}
                                size="icon"
                                variant={
                                  validFieldDate &&
                                  validFieldDate.getMinutes() === minute
                                    ? "default"
                                    : "ghost"
                                }
                                className="aspect-square shrink-0 sm:w-full"
                                onClick={() =>
                                  handleTimeChange("minute", minute.toString())
                                }
                              >
                                {minute.toString().padStart(2, "0")}
                              </Button>
                            )
                          )}
                        </div>
                        <ScrollBar
                          orientation="horizontal"
                          className="sm:hidden"
                        />
                      </ScrollArea>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              {displayError && <FormMessage />}
            </FormItem>
          );
        }}
      />
    </div>
  );
}
