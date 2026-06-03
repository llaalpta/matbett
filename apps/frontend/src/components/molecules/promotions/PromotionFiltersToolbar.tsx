"use client";

import type { BookmakerAccountEntity } from "@matbett/shared";
import { getLabel, promotionStatusOptions } from "@matbett/shared";
import type { Dispatch, SetStateAction } from "react";

import { Button } from "@/components/ui/button";
import {
  FilterBar,
  FilterBarControls,
  FilterBarField,
} from "@/components/ui/filter-bar";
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
      <FilterBarControls>
        <FilterBarField label="Buscar" htmlFor="promotionSearch" width="search">
          <Input
            id="promotionSearch"
            name="promotionSearch"
            className="h-8"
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
        </FilterBarField>

        <FilterBarField label="Estado">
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
              size="sm"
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
        </FilterBarField>

        <FilterBarField label="Casa / cuenta" width="wideSelect">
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
              size="sm"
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
        </FilterBarField>
      </FilterBarControls>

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
