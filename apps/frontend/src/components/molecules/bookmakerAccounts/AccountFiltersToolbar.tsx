"use client";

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
      <FilterBarControls>
        <FilterBarField label="Buscar" htmlFor="accountSearch" width="search">
          <Input
            id="accountSearch"
            name="accountSearch"
            className="h-8"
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
        </FilterBarField>

        <FilterBarField label="Tipo">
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
            <SelectTrigger size="sm" aria-label="Filtrar cuentas por tipo">
              <SelectValue placeholder="Todos los tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos los tipos</SelectItem>
              <SelectItem value="SPORTSBOOK">Bookmaker</SelectItem>
              <SelectItem value="EXCHANGE">Exchange</SelectItem>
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
