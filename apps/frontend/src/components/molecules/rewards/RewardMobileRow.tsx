"use client";

import type { RewardEntity } from "@matbett/shared";
import { getLabel, rewardStatusOptions } from "@matbett/shared";
import type { Row } from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrencyAmount } from "@/utils/formatters";
import {
  getRewardIdentitySummary,
  getRewardPromotionSummary,
  getRewardQualifySummary,
  getRewardUsageSummary,
} from "@/utils/rewards";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import type { RewardPromotionSummary } from "./reward-list.types";
import { getRewardPhaseSummary } from "./reward-table-columns";
import { RewardActions } from "./RewardActions";

type RewardMobileRowProps = {
  row: Row<RewardEntity>;
  promotionDataById: Map<string, RewardPromotionSummary>;
};

export function RewardMobileRow({
  row,
  promotionDataById,
}: RewardMobileRowProps) {
  const reward = row.original;
  const promotion = promotionDataById.get(reward.promotionId ?? "");
  const phaseSummary = getRewardPhaseSummary(reward, promotionDataById);
  const promotionSummary = getRewardPromotionSummary(reward, phaseSummary);
  const identitySummary = getRewardIdentitySummary(reward);
  const qualifySummary = getRewardQualifySummary(reward);
  const usageSummary = getRewardUsageSummary(reward);

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className="truncate font-medium"
            title={promotionSummary.primary}
          >
            {promotionSummary.primary}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={identitySummary.primary}
          >
            {identitySummary.primary}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {row.getCanExpand() ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => row.toggleExpanded()}
              aria-label={
                row.getIsExpanded()
                  ? "Ocultar actividad relacionada"
                  : "Ver actividad relacionada"
              }
              title={
                row.getIsExpanded()
                  ? "Ocultar actividad relacionada"
                  : "Ver actividad relacionada"
              }
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          ) : null}
          <RewardActions reward={reward} promotion={promotion} />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={reward.status}
          label={getCompactStatusLabel(
            reward.status,
            getLabel(rewardStatusOptions, reward.status)
          )}
          title={getLabel(rewardStatusOptions, reward.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {formatCurrencyAmount(reward.value ?? 0)}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Condiciones</div>
          <div className="truncate" title={qualifySummary.primary}>
            {qualifySummary.primary}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Uso</div>
          <div className="truncate" title={usageSummary.primary}>
            {usageSummary.primary}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <div className="font-medium tabular-nums">
            {formatCurrencyAmount(reward.totalBalance)}
          </div>
        </div>
      </div>
    </article>
  );
}
