"use client";

import { Eye } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function PromotionActions({ promotionId }: { promotionId: string }) {
  return (
    <div className="flex justify-end gap-0.5">
      <Link href={`/promotions/${promotionId}`}>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          title="Abrir promoción"
          aria-label="Abrir promoción"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
