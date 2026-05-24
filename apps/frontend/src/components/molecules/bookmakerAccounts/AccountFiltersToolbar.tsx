"use client";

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

import {
  defaultAccountFilters,
  type AccountFilters,
} from "./account-list.types";

type AccountFiltersToolbarProps = {
  filters: AccountFilters;
  pageSize: number;
  setFilters: Dispatch<SetStateAction<AccountFilters>>;
  setPagination: Dispatch<
    SetStateAction<{ pageIndex: number; pageSize: number }>
  >;
  resetSorting: () => void;
};

export function AccountFiltersToolbar({
  filters,
  pageSize,
  setFilters,
  setPagination,
  resetSorting,
}: AccountFiltersToolbarProps) {
  const resetPage = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  };

  return (
    <FilterBar>
      <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-1 xl:col-span-2">
          <label
            htmlFor="accountSearch"
            className="text-muted-foreground block text-xs font-medium tracking-[0.06em] uppercase"
          >
            Buscar
          </label>
          <Input
            id="accountSearch"
            name="accountSearch"
            placeholder="Casa o identificador"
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
            Tipo
          </div>
          <Select
            name="accountTypeFilter"
            value={filters.accountType}
            onValueChange={(value) => {
              setFilters((current) => ({
                ...current,
                accountType: value,
              }));
              resetPage();
            }}
          >
            <SelectTrigger
              className="w-full"
              aria-label="Filtrar cuentas por tipo"
            >
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los tipos</SelectItem>
              <SelectItem value="SPORTSBOOK">Bookmaker</SelectItem>
              <SelectItem value="EXCHANGE">Exchange</SelectItem>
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
            setFilters(defaultAccountFilters);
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
