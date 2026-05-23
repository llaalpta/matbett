"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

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
      <Link href={`/bets/batches/${batchId}`}>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          title="Ver operación"
          aria-label="Ver operación"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Button>
      </Link>
      <Link href={`/bets/${batchId}`}>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          title="Editar operación"
          aria-label="Editar operación"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Button>
      </Link>
      {onDelete ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive h-8 w-8 p-0"
          title="Eliminar operación"
          aria-label="Eliminar operación"
          onClick={onDelete}
          disabled={deleteDisabled}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
