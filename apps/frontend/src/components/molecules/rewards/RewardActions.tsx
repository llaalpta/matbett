"use client";

import type { RewardEntity } from "@matbett/shared";
import { Eye, Rows3 } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

import type { RewardPromotionSummary } from "./reward-list.types";

type RewardActionsProps = {
  reward: RewardEntity;
  promotion: RewardPromotionSummary | undefined;
};

export function RewardActions({ reward, promotion }: RewardActionsProps) {
  return (
    <div className="flex justify-end gap-0.5">
      {promotion ? (
        <Link href={`/promotions/${promotion.id}`}>
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Abrir promoción"
            tooltip="Abrir promoción"
            icon={<Rows3 className="h-4 w-4" />}
          />
        </Link>
      ) : null}
      <Link href={`/rewards/${reward.id}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir recompensa"
          tooltip="Abrir recompensa"
          icon={<Eye className="h-4 w-4" />}
        />
      </Link>
    </div>
  );
}
