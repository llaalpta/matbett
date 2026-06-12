import type {
  RewardListInput,
  RewardStatus,
  RewardType,
} from "@matbett/shared";

import type { PromotionServerModel } from "@/types/hooks";

export type RewardFilters = {
  status: RewardStatus | "ALL";
  type: RewardType | "ALL";
  promotionId: string | "ALL";
  globalFilter: string;
};

export type RewardPromotionSummary = {
  id: string;
  name: string;
  status: NonNullable<PromotionServerModel>["status"];
  promotion: PromotionServerModel;
};

export const defaultRewardFilters: RewardFilters = {
  status: "ALL",
  type: "ALL",
  promotionId: "ALL",
  globalFilter: "",
};

export function buildRewardListInput(params: {
  pageIndex: number;
  pageSize: number;
  sorting: RewardListInput["sorting"];
  filters: RewardFilters;
}): RewardListInput {
  const { filters, pageIndex, pageSize, sorting } = params;

  return {
    pageIndex,
    pageSize,
    sorting,
    status: filters.status === "ALL" ? undefined : filters.status,
    type: filters.type === "ALL" ? undefined : filters.type,
    promotionId:
      filters.promotionId === "ALL" ? undefined : filters.promotionId,
    globalFilter: filters.globalFilter.trim() || undefined,
  };
}
