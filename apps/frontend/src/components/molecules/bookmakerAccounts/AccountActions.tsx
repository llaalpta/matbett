"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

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
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Editar cuenta"
          aria-label="Editar cuenta"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </Link>
      {onDelete ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive h-7 w-7 p-0"
          title="Eliminar cuenta"
          aria-label="Eliminar cuenta"
          onClick={() => onDelete(account)}
          disabled={isDeleting}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
