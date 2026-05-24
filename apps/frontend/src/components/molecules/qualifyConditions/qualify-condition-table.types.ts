import type {
  QualifyConditionStatus,
  QualifyConditionType,
} from "@matbett/shared";

export type QualifyConditionFilters = {
  status: QualifyConditionStatus | "ALL";
  type: QualifyConditionType | "ALL";
  promotionId: string | "ALL";
  globalFilter: string;
};

export type PromotionActionData = {
  id: string;
  bookmakerAccountId?: string;
};

export const defaultQualifyConditionFilters: QualifyConditionFilters = {
  status: "ALL",
  type: "ALL",
  promotionId: "ALL",
  globalFilter: "",
};

export function getTrackingActionTooltip(reasons: string[]) {
  if (reasons.length === 0) {
    return undefined;
  }

  if (reasons.length === 1) {
    return reasons[0];
  }

  return `${reasons[0]} (+${reasons.length - 1} bloqueos más)`;
}
