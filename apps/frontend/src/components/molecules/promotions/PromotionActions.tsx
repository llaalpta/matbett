"use client";

import { Eye } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

export function PromotionActions({ promotionId }: { promotionId: string }) {
  return (
    <div className="flex justify-end gap-0.5">
      <Link href={`/promotions/${promotionId}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir promoción"
          tooltip="Abrir promoción"
          icon={<Eye className="h-4 w-4" />}
        />
      </Link>
    </div>
  );
}
