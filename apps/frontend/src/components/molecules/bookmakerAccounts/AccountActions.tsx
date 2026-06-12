"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

type AccountActionsProps = {
  accountId: string;
};

export function AccountActions({ accountId }: AccountActionsProps) {
  return (
    <div className="flex justify-end gap-0.5">
      <Link href={`/bookmaker-accounts/${accountId}/edit`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Editar cuenta"
          tooltip="Editar cuenta"
          icon={<Pencil className="h-4 w-4" />}
        />
      </Link>
    </div>
  );
}
