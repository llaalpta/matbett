"use client";

import type { QualifyConditionEntity } from "@matbett/shared";
import { Eye, Rows3 } from "lucide-react";
import Link from "next/link";

import { TableActionButton } from "@/components/ui/table-action-button";

import type { PromotionActionData } from "./qualify-condition-table.types";

type QualifyConditionActionsProps = {
  condition: QualifyConditionEntity;
  promotionData: PromotionActionData | undefined;
  showRewardAction: boolean;
};

export function QualifyConditionActions({
  condition,
  promotionData,
  showRewardAction,
}: QualifyConditionActionsProps) {
  const primaryReward = condition.linkedRewards[0];
  void promotionData;

  return (
    <div className="flex justify-end gap-0.5">
      {showRewardAction && primaryReward ? (
        <Link href={`/rewards/${primaryReward.id}`}>
          <TableActionButton
            variant="ghost"
            size="sm"
            label="Abrir recompensa"
            tooltip="Abrir recompensa"
            icon={<Rows3 className="h-4 w-4" />}
          />
        </Link>
      ) : null}
      <Link href={`/qualify-conditions/${condition.id}`}>
        <TableActionButton
          variant="ghost"
          size="sm"
          label="Abrir condición"
          tooltip="Abrir condición"
          icon={<Eye className="h-4 w-4" />}
        />
      </Link>
    </div>
  );
}
