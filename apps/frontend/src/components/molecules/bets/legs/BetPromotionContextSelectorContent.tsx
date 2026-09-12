"use client";

import {
  cashbackCalculationMethodOptions,
  getLabel,
  qualifyConditionTypeOptions,
  requiredBetOutcomeOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import { Gift, ListChecks, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  QualifyTrackingContext,
  RewardUsageContext,
} from "@/hooks/domain/bets/useBetPromotionContextAssignment";
import {
  formatCurrencyAmount,
  formatFixedNumber,
  formatFixedPercentage,
  formatPhaseContextLabel,
} from "@/utils/formatters";

type BetPromotionContextSelectorContentProps = {
  qualifyContexts: QualifyTrackingContext[];
  rewardUsageContexts: RewardUsageContext[];
  hasAvailableContexts: boolean;
  hasContext: (contextKey: string) => boolean;
  getQualifyContextKey: (context: QualifyTrackingContext) => string;
  getRewardUsageContextKey: (context: RewardUsageContext) => string;
  onSelectQualifyContext: (context: QualifyTrackingContext) => void;
  onSelectRewardUsageContext: (context: RewardUsageContext) => void;
};

function formatRewardSummary(
  rewards: Array<{
    rewardType: string;
    rewardValue: number;
    phaseName: string;
  }>,
  promotionName: string
) {
  return rewards
    .map((reward) =>
      [
        getLabel(rewardTypeOptions, reward.rewardType),
        formatCurrencyAmount(reward.rewardValue),
        formatPhaseContextLabel({
          phaseName: reward.phaseName,
          promotionName,
        }),
      ]
        .filter(Boolean)
        .join(" · ")
    )
    .join(", ");
}

function isPresentString(value: string | undefined): value is string {
  return value !== undefined && value.length > 0;
}

function formatOddsRange(minOdds?: number, maxOdds?: number) {
  if (minOdds !== undefined && maxOdds !== undefined) {
    return `Cuota ${formatFixedNumber(minOdds)}-${formatFixedNumber(maxOdds)}`;
  }
  if (minOdds !== undefined) {
    return `Cuota min. ${formatFixedNumber(minOdds)}`;
  }
  if (maxOdds !== undefined) {
    return `Cuota max. ${formatFixedNumber(maxOdds)}`;
  }
  return undefined;
}

function formatStakeRange(minStake?: number, maxStake?: number) {
  if (minStake !== undefined && maxStake !== undefined) {
    return `Stake ${formatCurrencyAmount(minStake)}-${formatCurrencyAmount(maxStake)}`;
  }
  if (minStake !== undefined) {
    return `Stake min. ${formatCurrencyAmount(minStake)}`;
  }
  if (maxStake !== undefined) {
    return `Stake max. ${formatCurrencyAmount(maxStake)}`;
  }
  return undefined;
}

function buildRestrictionDetails(
  preview:
    | QualifyTrackingContext["conditionPreview"]
    | RewardUsageContext["usagePreview"]
    | undefined
) {
  if (!preview) {
    return [];
  }

  return [
    formatOddsRange(preview.minOdds, preview.maxOdds),
    formatStakeRange(preview.minStake, preview.maxStake),
    preview.requiredBetOutcome
      ? `Resultado: ${getLabel(
          requiredBetOutcomeOptions,
          preview.requiredBetOutcome
        )}`
      : undefined,
    preview.allowRetries === false ? "Sin reintentos" : undefined,
    preview.maxAttempts !== undefined
      ? `Intentos max. ${preview.maxAttempts}`
      : undefined,
    preview.allowMultipleBets === false ? "Un solo uso/apuesta" : undefined,
    preview.onlyFirstBetCounts ? "Solo cuenta la primera apuesta" : undefined,
  ].filter(isPresentString);
}

function buildQualifyDetails(context: QualifyTrackingContext) {
  const preview = context.conditionPreview;

  return [
    preview?.targetStake !== undefined
      ? `Objetivo ${formatCurrencyAmount(preview.targetStake)}`
      : undefined,
    preview?.cashbackPercentage !== undefined
      ? `Cashback ${formatFixedPercentage(preview.cashbackPercentage, 0)}`
      : undefined,
    preview?.maxCashbackAmount !== undefined
      ? `Max. ${formatCurrencyAmount(preview.maxCashbackAmount)}`
      : undefined,
    preview?.calculationMethod
      ? getLabel(cashbackCalculationMethodOptions, preview.calculationMethod)
      : undefined,
    ...buildRestrictionDetails(preview),
  ].filter(isPresentString);
}

function buildUsageDetails(context: RewardUsageContext) {
  const preview = context.usagePreview;

  return [
    preview?.remainingBalance !== undefined
      ? `Disponible ${formatCurrencyAmount(preview.remainingBalance)}`
      : undefined,
    preview?.totalUsed !== undefined
      ? `Usado ${formatCurrencyAmount(preview.totalUsed)}`
      : undefined,
    preview?.remainingRollover !== undefined
      ? `Rollover pendiente ${formatCurrencyAmount(preview.remainingRollover)}`
      : undefined,
    preview?.rolloverProgress !== undefined
      ? `Rollover ${formatCurrencyAmount(preview.rolloverProgress)}`
      : undefined,
    preview?.totalCashback !== undefined
      ? `Cashback ${formatCurrencyAmount(preview.totalCashback)}`
      : undefined,
    preview?.oddsUsed !== undefined ? `Usos ${preview.oddsUsed}` : undefined,
    preview?.normalOdds !== undefined
      ? `Cuota normal ${formatFixedNumber(preview.normalOdds)}`
      : undefined,
    preview?.enhancedOdds !== undefined
      ? `Cuota mejorada ${formatFixedNumber(preview.enhancedOdds)}`
      : undefined,
    preview?.stakeNotReturned === true ? "SNR" : undefined,
    preview?.mustUseComplete ? "Uso completo" : undefined,
    ...buildRestrictionDetails(preview),
  ].filter(isPresentString);
}

function ContextDetailList({ items }: { items: string[] }) {
  if (items.length === 0) {
    return (
      <div className="text-muted-foreground text-xs">
        Sin restricciones adicionales registradas.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Badge key={item} variant="secondary" className="font-normal">
          {item}
        </Badge>
      ))}
    </div>
  );
}

function ContextOptionCard({
  badge,
  title,
  subtitle,
  details,
  isAlreadyLinked,
  onSelect,
}: {
  badge: string;
  title: string;
  subtitle: string;
  details: string[];
  isAlreadyLinked: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="bg-background rounded-md border p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge variant="outline">{badge}</Badge>
            <div className="truncate text-sm font-semibold">{title}</div>
          </div>
          <div className="text-muted-foreground text-xs">{subtitle}</div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isAlreadyLinked}
          onClick={onSelect}
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          {isAlreadyLinked ? "Vinculado" : "Vincular"}
        </Button>
      </div>
      <div className="mt-3">
        <ContextDetailList items={details} />
      </div>
    </div>
  );
}

function ContextSelectorSection({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <div className="flex items-start gap-2">
        <div className="text-muted-foreground mt-0.5">{icon}</div>
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-muted-foreground text-xs">{description}</p>
        </div>
      </div>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

export function BetPromotionContextSelectorContent({
  qualifyContexts,
  rewardUsageContexts,
  hasAvailableContexts,
  hasContext,
  getQualifyContextKey,
  getRewardUsageContextKey,
  onSelectQualifyContext,
  onSelectRewardUsageContext,
}: BetPromotionContextSelectorContentProps) {
  return (
    <div className="max-h-[560px] overflow-auto rounded-md border p-3">
      <div className="space-y-5">
        {qualifyContexts.length > 0 ? (
          <ContextSelectorSection
            title="Condiciones de calificación"
            description="Apuestas que pueden cumplir una condición vinculada a recompensas."
            icon={<ListChecks className="h-4 w-4" />}
          >
            {qualifyContexts.map((context) => {
              const contextKey = getQualifyContextKey(context);
              const isAlreadyLinked = hasContext(contextKey);

              return (
                <ContextOptionCard
                  key={context.qualifyConditionId}
                  badge="Condición"
                  title={context.promotionName}
                  subtitle={[
                    getLabel(
                      qualifyConditionTypeOptions,
                      context.qualifyConditionType
                    ),
                    context.description,
                    formatRewardSummary(context.rewards, context.promotionName),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  details={buildQualifyDetails(context)}
                  isAlreadyLinked={isAlreadyLinked}
                  onSelect={() => onSelectQualifyContext(context)}
                />
              );
            })}
          </ContextSelectorSection>
        ) : null}

        {rewardUsageContexts.length > 0 ? (
          <ContextSelectorSection
            title="Uso de recompensas"
            description="Recompensas disponibles para registrar su uso en esta apuesta."
            icon={<Gift className="h-4 w-4" />}
          >
            {rewardUsageContexts.map((context) => {
              const contextKey = getRewardUsageContextKey(context);
              const isAlreadyLinked = hasContext(contextKey);

              return (
                <ContextOptionCard
                  key={context.usageTrackingId}
                  badge="Uso"
                  title={context.promotionName}
                  subtitle={[
                    formatPhaseContextLabel({
                      phaseName: context.phaseName,
                      promotionName: context.promotionName,
                    }),
                    getLabel(rewardTypeOptions, context.rewardType),
                    formatCurrencyAmount(context.rewardValue),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  details={buildUsageDetails(context)}
                  isAlreadyLinked={isAlreadyLinked}
                  onSelect={() => onSelectRewardUsageContext(context)}
                />
              );
            })}
          </ContextSelectorSection>
        ) : null}

        {!hasAvailableContexts ? (
          <div className="text-muted-foreground rounded-md border border-dashed px-3 py-8 text-center text-sm">
            No hay condiciones ni recompensas disponibles para la cuenta
            seleccionada en esta apuesta.
          </div>
        ) : null}
      </div>
    </div>
  );
}
