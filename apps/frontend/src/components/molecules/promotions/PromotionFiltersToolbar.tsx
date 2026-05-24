"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import { getLabel, promotionStatusOptions } from "@matbett/shared";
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
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";

import {
  defaultPromotionFilters,
  isPromotionStatusFilter,
  type PromotionFilters,
} from "./promotion-list.types";

type PromotionFiltersToolbarProps = {
  filters: PromotionFilters;
  pageSize: number;
  accounts: BookmakerAccountEntity[];
  setFilters: Dispatch<SetStateAction<PromotionFilters>>;
  setPagination: Dispatch<
    SetStateAction<{ pageIndex: number; pageSize: number }>
  >;
  resetSorting: () => void;
};

export function PromotionFiltersToolbar({
  filters,
  pageSize,
  accounts,
  setFilters,
  setPagination,
  resetSorting,
}: PromotionFiltersToolbarProps) {
  const resetPage = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  return (
    <FilterBar>
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-1 xl:col-span-2">
          <label
            htmlFor="promotionSearch"
            className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
          >
            Buscar
          </label>
          <Input
            id="promotionSearch"
            name="promotionSearch"
            placeholder="Nombre o descripción"
            value={filters.globalFilter}
            onChange={(event) => {
              setFilters((current) => ({
                ...current,
                globalFilter: event.target.value,
              }));
              resetPage();
            }}
          />
        </div>

        <div className="space-y-1">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Estado
          </div>
          <Select
            name="promotionStatus"
            value={filters.status}
            onValueChange={(value) => {
              if (!isPromotionStatusFilter(value)) {
                return;
              }
              setFilters((current) => ({ ...current, status: value }));
              resetPage();
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar promociones por estado"
            >
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los estados</SelectItem>
              {promotionStatusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {getLabel(promotionStatusOptions, option.value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1 xl:col-span-2">
          <div className="text-muted-foreground text-xs font-medium tracking-[0.06em] uppercase">
            Casa / cuenta
          </div>
          <Select
            name="promotionBookmakerAccount"
            value={filters.bookmakerAccountId}
            onValueChange={(value) => {
              setFilters((current) => ({
                ...current,
                bookmakerAccountId: value,
              }));
              resetPage();
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar promociones por casa y cuenta"
            >
              <SelectValue placeholder="Todas las cuentas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todas las cuentas</SelectItem>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {formatBookmakerAccountLabel(account)}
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
            setFilters(defaultPromotionFilters);
            resetSorting();
            setPagination({
              pageIndex: 0,
              pageSize,
            });
          }}
        >
          Limpiar filtros
        </Button>
      </div>
    </FilterBar>
  );
}
