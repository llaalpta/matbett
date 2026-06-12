"use client";

import { getLabel, promotionStatusOptions } from "@matbett/shared";
import type { PromotionEntity } from "@matbett/shared";
import type { Row } from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { cn } from "@/lib/utils";
import { formatCurrencyAmount, formatDate } from "@/utils/formatters";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import { getPromotionRewardCount } from "./promotion-list.types";
import { PromotionActions } from "./PromotionActions";

type PromotionMobileRowProps = {
  row: Row<PromotionEntity>;
  bookmakerAccountLabelById: Map<string, string>;
};

export function PromotionMobileRow({
  row,
  bookmakerAccountLabelById,
}: PromotionMobileRowProps) {
  const promotion = row.original;
  const rewardsCount = getPromotionRewardCount(promotion);
  const accountLabel =
    bookmakerAccountLabelById.get(promotion.bookmakerAccountId ?? "") ??
    `${promotion.bookmaker}${promotion.bookmakerAccountIdentifier ? ` · ${promotion.bookmakerAccountIdentifier}` : ""}`;

  return (
    <article
      className={cn(
        "border-border/70 bg-background rounded-md border p-2 text-xs",
        row.getIsExpanded() && "border-primary/20 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate font-medium" title={promotion.name}>
            {promotion.name}
          </div>
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={accountLabel}
          >
            {accountLabel}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {rewardsCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={() => {
                row.toggleExpanded();
              }}
              aria-label={
                row.getIsExpanded()
                  ? "Ocultar recompensas de la promoción"
                  : "Ver recompensas de la promoción"
              }
              title={
                row.getIsExpanded()
                  ? "Ocultar recompensas de la promoción"
                  : "Ver recompensas de la promoción"
              }
            >
              {row.getIsExpanded() ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          ) : null}
          <PromotionActions promotionId={promotion.id} />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge
          status={promotion.status}
          label={getCompactStatusLabel(
            promotion.status,
            getLabel(promotionStatusOptions, promotion.status)
          )}
          title={getLabel(promotionStatusOptions, promotion.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {rewardsCount} recompensa{rewardsCount === 1 ? "" : "s"}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Inicio</div>
          <div className="tabular-nums">
            {promotion.timeframeStart
              ? formatDate(promotion.timeframeStart)
              : "Sin resolver"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Fin</div>
          <div className="tabular-nums">
            {promotion.timeframeEnd
              ? formatDate(promotion.timeframeEnd)
              : "Sin fecha de fin"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Balance</div>
          <TableMetricValue
            value={formatCurrencyAmount(promotion.totalBalance)}
            className="min-w-0 text-left"
            tone={
              promotion.totalBalance > 0
                ? "positive"
                : promotion.totalBalance < 0
                  ? "negative"
                  : "neutral"
            }
          />
        </div>
        <div>
          <div className="text-muted-foreground">Actividad</div>
          <div>
            {promotion.totalLegs ?? 0} apuestas · {promotion.totalDeposits ?? 0}{" "}
            depósitos
          </div>
        </div>
      </div>
    </article>
  );
}
