import type {
  PromotionEntity,
  PromotionListInput,
  PromotionStatus,
  RewardEntity,
} from "@matbett/shared";
import { promotionStatusOptions } from "@matbett/shared";

export type PromotionFilters = {
  status: PromotionStatus | "ALL";
  bookmakerAccountId: string | "ALL";
  globalFilter: string;
};

export type PromotionRewardRow = {
  phaseId: string;
  phaseName: string;
  phaseIndex: number;
  reward: RewardEntity;
};

export type PromotionAccountSummary = {
  id: string;
  label: string;
};

export const defaultPromotionFilters: PromotionFilters = {
  status: "ALL",
  bookmakerAccountId: "ALL",
  globalFilter: "",
};

export function isPromotionStatusFilter(
  value: string
): value is PromotionFilters["status"] {
  return (
    value === "ALL" ||
    promotionStatusOptions.some((option) => option.value === value)
  );
}

export function getPromotionRewardCount(promotion: PromotionEntity) {
  return promotion.phases.reduce((sum, phase) => sum + phase.rewards.length, 0);
}

export function flattenPromotionRewards(
  promotion: PromotionEntity
): PromotionRewardRow[] {
  return promotion.phases.flatMap((phase, phaseIndex) =>
    phase.rewards.map((reward) => ({
      phaseId: phase.id,
      phaseName: phase.name,
      phaseIndex,
      reward,
    }))
  );
}

export function buildPromotionListInput(params: {
  pageIndex: number;
  pageSize: number;
  sorting: PromotionListInput["sorting"];
  filters: PromotionFilters;
}): PromotionListInput {
  const { pageIndex, pageSize, sorting, filters } = params;

  return {
    pageIndex,
    pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    bookmakerAccountId:
      filters.bookmakerAccountId === "ALL"
        ? undefined
        : filters.bookmakerAccountId,
    globalFilter: filters.globalFilter.trim() || undefined,
  };
}
