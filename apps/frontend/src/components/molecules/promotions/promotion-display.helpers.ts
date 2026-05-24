import {
  getLabel,
  rewardStatusOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import type { RewardEntity } from "@matbett/shared";

import {
  formatCurrencyAmount,
  formatPhaseContextLabel,
} from "@/utils/formatters";

export function getPromotionPhaseSummary(
  promotionName: string,
  phaseName: string,
  phaseIndex: number
) {
  return {
    primary:
      formatPhaseContextLabel({
        phaseName,
        phaseIndex,
        promotionName,
      }) ?? `F${phaseIndex + 1}`,
  };
}

export function getPromotionRewardQualifySummary(reward: RewardEntity) {
  if (reward.qualifyConditions.length === 0) {
    return {
      primary: "Sin condiciones",
      secondary: "No requiere calificación",
    };
  }

  const fulfilledCount = reward.qualifyConditions.filter(
    (condition) => condition.status === "FULFILLED"
  ).length;

  return {
    primary: `${fulfilledCount}/${reward.qualifyConditions.length}`,
    secondary: undefined,
  };
}

export function getPromotionRewardUsageFollowUp(reward: RewardEntity) {
  if (!reward.usageTracking) {
    return {
      primary: "Sin uso",
      secondary: undefined,
    };
  }

  switch (reward.usageTracking.type) {
    case "FREEBET":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalUsed)} usado · ${formatCurrencyAmount(reward.usageTracking.remainingBalance)} restante`,
        secondary: undefined,
      };
    case "BET_BONUS_ROLLOVER":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.rolloverProgress)} rollover · ${formatCurrencyAmount(reward.usageTracking.remainingRollover)} restante`,
        secondary: undefined,
      };
    case "BET_BONUS_NO_ROLLOVER":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalUsed)} usado`,
        secondary: undefined,
      };
    case "CASHBACK_FREEBET":
      return {
        primary: `${formatCurrencyAmount(reward.usageTracking.totalCashback)} cashback`,
        secondary: undefined,
      };
    case "ENHANCED_ODDS":
      return {
        primary: reward.usageTracking.oddsUsed ? "Cuota usada" : "Sin uso",
        secondary: undefined,
      };
    case "CASINO_SPINS":
      return {
        primary: `${reward.usageTracking.spinsUsed} usados · ${reward.usageTracking.remainingSpins} restantes`,
        secondary: undefined,
      };
    default:
      return {
        primary: `Balance ${formatCurrencyAmount(reward.totalBalance)}`,
        secondary: undefined,
      };
  }
}

export function getPromotionRewardTypeLabel(reward: RewardEntity) {
  return getLabel(rewardTypeOptions, reward.type);
}

export function getPromotionRewardStatusLabel(reward: RewardEntity) {
  return getLabel(rewardStatusOptions, reward.status);
}
