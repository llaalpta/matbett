"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/atoms/ConfirmDialog";
import { Button } from "@/components/ui/button";

type DetailDeleteActionProps = {
  label: string;
  dialogTitle: string;
  dialogDescription: string;
  confirmText: string;
  isPending?: boolean;
  disabledReason?: string;
  onConfirm: () => void;
};

export function DetailDeleteAction({
  label,
  dialogTitle,
  dialogDescription,
  confirmText,
  isPending = false,
  disabledReason,
  onConfirm,
}: DetailDeleteActionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isDisabled = isPending || Boolean(disabledReason);
  const title = disabledReason ?? (isPending ? "Eliminando..." : label);

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={isDisabled}
        title={title}
        onClick={() => setIsDialogOpen(true)}
      >
        <Trash2 className="mr-2 h-4 w-4" />
        {label}
      </Button>

      <ConfirmDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={dialogTitle}
        description={dialogDescription}
        confirmText={confirmText}
        cancelText="Cancelar"
        confirmVariant="destructive"
        onConfirm={onConfirm}
      />
    </>
  );
}
