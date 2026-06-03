"use client";

import type { RewardEntity } from "@matbett/shared";
import { Plus } from "lucide-react";
import Link from "next/link";

import { QualifyConditionOperationalTable } from "@/components/molecules/qualifyConditions/QualifyConditionOperationalTable";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RelatedEntityEmptyState } from "@/components/ui/related-entity-empty-state";

type RewardQualifyConditionsTableProps = {
  reward: RewardEntity;
  canAdd: boolean;
  disabledReason?: string;
};

export function RewardQualifyConditionsTable({
  reward,
  canAdd,
  disabledReason,
}: RewardQualifyConditionsTableProps) {
  const hasQualifyConditions = reward.qualifyConditions.length > 0;
  const addConditionAction = canAdd ? (
    <Link href={`/qualify-conditions/new/from-reward/${reward.id}`}>
      <Button variant="outline" size="sm">
        <Plus className="mr-2 h-4 w-4" />
        Añadir condición
      </Button>
    </Link>
  ) : (
    <Button variant="outline" size="sm" disabled title={disabledReason}>
      <Plus className="mr-2 h-4 w-4" />
      Añadir condición
    </Button>
  );

  if (!hasQualifyConditions) {
    return (
      <section>
        <RelatedEntityEmptyState
          title="Sin condiciones de calificación"
          description="Añade una condición cuando esta recompensa requiera depósito, apuesta u otro seguimiento de calificación."
          action={addConditionAction}
          className="min-h-[120px]"
        />
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">
            Condiciones de calificación
          </h2>
          <p className="text-muted-foreground text-sm">
            Revisión y tracking de las condiciones vinculadas a esta recompensa.
          </p>
        </div>
        {addConditionAction}
      </div>

      <QualifyConditionOperationalTable
        fixedRewardId={reward.id}
        showFilters={false}
        hideParentColumn
        showRewardAction={false}
        showFooter={false}
        pageSize={50}
        variant="embedded"
        emptyState={
          <EmptyState
            title="Sin condiciones de calificación"
            description="No hay condiciones asociadas a esta recompensa."
            className="min-h-[120px] border-none px-0 py-0"
          />
        }
      />
    </section>
  );
}
