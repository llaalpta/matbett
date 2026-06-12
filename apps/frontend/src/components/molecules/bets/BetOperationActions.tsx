"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

type BetOperationActionsProps = {
  batchId: string;
};

export function BetOperationActions({ batchId }: BetOperationActionsProps) {
  return (
    <div className="flex justify-end gap-1">
      <Link href={`/bets/${batchId}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir operación"
          tooltip="Abrir operación"
          icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
        />
      </Link>
    </div>
  );
}
