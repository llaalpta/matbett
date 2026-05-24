"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

type BetOperationActionsProps = {
  batchId: string;
  deleteDisabled?: boolean;
  onDelete?: () => void;
};

export function BetOperationActions({
  batchId,
  deleteDisabled = false,
  onDelete,
}: BetOperationActionsProps) {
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
      {onDelete ? (
        <TableActionButton
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive h-8 w-8 p-0"
          label="Eliminar operación"
          tooltip={
            deleteDisabled
              ? "Espera a que termine la eliminación en curso."
              : "Eliminar operación"
          }
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
          onClick={onDelete}
          disabled={deleteDisabled}
        />
      ) : null}
    </div>
  );
}
