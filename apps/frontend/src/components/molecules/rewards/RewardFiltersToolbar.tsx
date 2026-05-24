"use client";

import {
  getLabel,
  rewardStatusOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import type { Dispatch, SetStateAction } from "react";

import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PromotionServerModel } from "@/types/hooks";

import { defaultRewardFilters, type RewardFilters } from "./reward-list.types";

type RewardFiltersToolbarProps = {
  filters: RewardFilters;
  promotions: Array<NonNullable<PromotionServerModel>>;
  pagination: PaginationState;
  setFilters: Dispatch<SetStateAction<RewardFilters>>;
  setPagination: Dispatch<SetStateAction<PaginationState>>;
  setSorting: Dispatch<SetStateAction<SortingState>>;
};

function isRewardStatusFilter(value: string): value is RewardFilters["status"] {
  return (
    value === "ALL" ||
    rewardStatusOptions.some((option) => option.value === value)
  );
}

function isRewardTypeFilter(value: string): value is RewardFilters["type"] {
  return (
    value === "ALL" ||
    rewardTypeOptions.some((option) => option.value === value)
  );
}

export function RewardFiltersToolbar({
  filters,
  pagination,
  promotions,
  setFilters,
  setPagination,
  setSorting,
}: RewardFiltersToolbarProps) {
  return (
    <FilterBar>
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-1 xl:col-span-2">
          <label
            htmlFor="rewardSearch"
            className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
          >
            Buscar
          </label>
          <Input
            id="rewardSearch"
            name="rewardSearch"
            placeholder="Promoción, tipo o restricciones"
            value={filters.globalFilter}
            onChange={(event) => {
              setFilters((current) => ({
                ...current,
                globalFilter: event.target.value,
              }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          />
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Estado
          </div>
          <Select
            name="rewardStatus"
            value={filters.status}
            onValueChange={(value) => {
              if (!isRewardStatusFilter(value)) {
                return;
              }
              setFilters((current) => ({ ...current, status: value }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar recompensas por estado"
            >
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              {rewardStatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Tipo
          </div>
          <Select
            name="rewardType"
            value={filters.type}
            onValueChange={(value) => {
              if (!isRewardTypeFilter(value)) {
                return;
              }
              setFilters((current) => ({ ...current, type: value }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar recompensas por tipo"
            >
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los tipos</SelectItem>
              {rewardTypeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {getLabel(rewardTypeOptions, option.value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Promoción
          </div>
          <Select
            name="rewardPromotion"
            value={filters.promotionId}
            onValueChange={(value) => {
              setFilters((current) => ({
                ...current,
                promotionId: value,
              }));
              setPagination((current) => ({ ...current, pageIndex: 0 }));
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar recompensas por promoción"
            >
              <SelectValue placeholder="Todas las promociones" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todas las promociones</SelectItem>
              {promotions.map((promotion) => (
                <SelectItem key={promotion.id} value={promotion.id}>
                  {promotion.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-start sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setFilters(defaultRewardFilters);
            setSorting([{ id: "nextQualifyDeadline", desc: false }]);
            setPagination({
              pageIndex: 0,
              pageSize: pagination.pageSize,
            });
          }}
        >
          Limpiar filtros
        </Button>
      </div>
    </FilterBar>
  );
}
