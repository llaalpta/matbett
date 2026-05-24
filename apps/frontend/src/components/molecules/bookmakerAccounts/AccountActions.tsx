"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

type AccountActionsProps = {
  account: BookmakerAccountEntity;
  onDelete?: (account: BookmakerAccountEntity) => void;
  isDeleting?: boolean;
};

export function AccountActions({
  account,
  onDelete,
  isDeleting = false,
}: AccountActionsProps) {
  return (
    <div className="flex justify-end gap-0.5">
      <Link href={`/bookmaker-accounts/${account.id}/edit`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Editar cuenta"
          tooltip="Editar cuenta"
          icon={<Pencil className="h-4 w-4" />}
        />
      </Link>
      {onDelete ? (
        <TableActionButton
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive h-7 w-7 p-0"
          label="Eliminar cuenta"
          tooltip={
            isDeleting
              ? "Espera a que termine la eliminación en curso."
              : "Eliminar cuenta"
          }
          icon={<Trash2 className="h-4 w-4" />}
          onClick={() => onDelete(account)}
          disabled={isDeleting}
        />
      ) : null}
    </div>
  );
}
