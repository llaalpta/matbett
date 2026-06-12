"use client";

import type { QualifyConditionEntity } from "@matbett/shared";
import {
  getLabel,
  qualifyConditionStatusOptions,
  qualifyConditionTypeOptions,
} from "@matbett/shared";
import type { Row } from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/utils/formatters";
import {
  getQualifyConditionParentSummary,
  getQualifyConditionSummary,
  getQualifyTrackingSummary,
} from "@/utils/qualifyConditions";
import { getCompactStatusLabel } from "@/utils/statusLabels";

import type { PromotionActionData } from "./qualify-condition-table.types";
import { QualifyConditionActions } from "./QualifyConditionActions";

type QualifyConditionMobileRowProps = {
  row: Row<QualifyConditionEntity>;
  promotionData: PromotionActionData | undefined;
  showRewardAction: boolean;
};

export function QualifyConditionMobileRow({
  row,
  promotionData,
  showRewardAction,
}: QualifyConditionMobileRowProps) {
  const condition = row.original;
  const parentSummary = getQualifyConditionParentSummary(condition);
  const conditionSummary = getQualifyConditionSummary(condition);
  const trackingSummary = getQualifyTrackingSummary(condition);
  const hasTracking = condition.trackingStats.totalParticipations > 0;

  return (
    <article className="border-border/70 bg-background rounded-md border p-2 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {!showRewardAction ? null : (
            <div className="truncate font-medium" title={parentSummary.primary}>
              {parentSummary.primary}
            </div>
          )}
          <div
            className="text-muted-foreground mt-0.5 truncate text-[11px]"
            title={conditionSummary.primary}
          >
            {conditionSummary.primary}
          </div>
        </div>
        <QualifyConditionActions
          condition={condition}
          promotionData={promotionData}
          showRewardAction={showRewardAction}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        {hasTracking ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => {
              row.toggleExpanded();
            }}
            aria-label={
              row.getIsExpanded()
                ? "Ocultar apuestas o depósitos relacionados"
                : "Ver apuestas o depósitos relacionados"
            }
            title={
              row.getIsExpanded()
                ? "Ocultar apuestas o depósitos relacionados"
                : "Ver apuestas o depósitos relacionados"
            }
          >
            {row.getIsExpanded() ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </Button>
        ) : null}
        <StatusBadge
          status={condition.status}
          label={getCompactStatusLabel(
            condition.status,
            getLabel(qualifyConditionStatusOptions, condition.status)
          )}
          title={getLabel(qualifyConditionStatusOptions, condition.status)}
        />
        <span className="text-muted-foreground text-[11px]">
          {getLabel(qualifyConditionTypeOptions, condition.type)}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] sm:grid-cols-4">
        <div>
          <div className="text-muted-foreground">Inicio</div>
          <div className="truncate">
            {condition.timeframeStart
              ? formatDate(condition.timeframeStart)
              : "Sin resolver"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Fin</div>
          <div className="truncate">
            {condition.timeframeEnd
              ? formatDate(condition.timeframeEnd)
              : "Sin resolver"}
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">Progreso</div>
          <div className="truncate" title={trackingSummary.label}>
            {trackingSummary.label}
          </div>
        </div>
      </div>
    </article>
  );
}
