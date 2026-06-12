"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type TableActionButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "title"
> & {
  label: string;
  tooltip?: string;
  icon: ReactNode;
};

export function TableActionButton({
  label,
  tooltip,
  icon,
  className,
  disabled,
  ...props
}: TableActionButtonProps) {
  const button = (
    <Button
      variant="ghost"
      size="sm"
      className={cn("h-7 w-7 p-0", className)}
      aria-label={label}
      title={tooltip ?? label}
      disabled={disabled}
      {...props}
    >
      {icon}
    </Button>
  );

  if (!tooltip && !disabled) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">{button}</span>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{tooltip ?? label}</TooltipContent>
    </Tooltip>
  );
}
