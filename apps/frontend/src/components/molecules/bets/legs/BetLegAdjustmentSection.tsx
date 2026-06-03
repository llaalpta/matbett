"use client";

import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableActionButton } from "@/components/ui/table-action-button";
import { cn } from "@/lib/utils";

type BetLegAdjustmentSectionProps = {
  options: Array<{ value: "UNMATCHED" | "PREPAYMENT"; label: string }>;
  value?: "UNMATCHED" | "PREPAYMENT";
  onValueChange: (value?: "UNMATCHED" | "PREPAYMENT") => void;
};

export function BetLegAdjustmentSection({
  options,
  value,
  onValueChange,
}: BetLegAdjustmentSectionProps) {
  if (options.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium">Ajuste</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = value === option.value;

          return (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              onClick={() => onValueChange(isActive ? undefined : option.value)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function BetLegAdjustmentActions({
  options,
  value,
  onValueChange,
}: BetLegAdjustmentSectionProps) {
  if (options.length === 0) {
    return null;
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
      {options.map((option) => {
        const isActive = value === option.value;
        const label = isActive
          ? `Quitar ajuste ${option.label}`
          : `Aplicar ajuste ${option.label}`;

        return (
          <TableActionButton
            key={option.value}
            type="button"
            label={label}
            tooltip={label}
            aria-pressed={isActive}
            className={cn(
              isActive &&
                "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
            )}
            icon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => onValueChange(isActive ? undefined : option.value)}
          />
        );
      })}
    </div>
  );
}
