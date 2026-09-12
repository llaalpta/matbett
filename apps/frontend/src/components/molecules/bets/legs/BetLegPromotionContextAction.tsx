"use client";

import { CheckCircle2, Link2, Plus, Target, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAvailableBetPromotionContexts } from "@/hooks/api/useBets";
import { useBetPromotionContextAssignment } from "@/hooks/domain/bets/useBetPromotionContextAssignment";
import { cn } from "@/lib/utils";

import { BetPromotionContextSelectorContent } from "./BetPromotionContextSelectorContent";

type BetLegPromotionContextActionProps = {
  legIndex: number;
  bookmakerAccountId: string | undefined;
};

export function BetLegPromotionContextAction({
  legIndex,
  bookmakerAccountId,
}: BetLegPromotionContextActionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const availableContexts =
    useAvailableBetPromotionContexts(bookmakerAccountId);
  const qualifyContexts = availableContexts.data?.qualifyTrackingContexts ?? [];
  const rewardUsageContexts = availableContexts.data?.rewardUsageContexts ?? [];
  const {
    strategy,
    currentTarget,
    getSummariesForLeg,
    hasContext,
    getQualifyContextKey,
    getRewardUsageContextKey,
    addQualifyContextToLeg,
    addRewardUsageContextToLeg,
    removeContext,
    markSummaryAsCalculationTarget,
  } = useBetPromotionContextAssignment({
    qualifyContexts,
    rewardUsageContexts,
  });
  const isDisabled = !bookmakerAccountId;
  const hasAvailableContexts =
    qualifyContexts.length > 0 || rewardUsageContexts.length > 0;
  const linkedContexts = getSummariesForLeg(legIndex);
  const hasLinkedContexts = linkedContexts.length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "relative h-7 w-7 p-0",
            hasLinkedContexts &&
              "bg-sky-50 text-sky-700 hover:bg-sky-100 hover:text-sky-800"
          )}
          disabled={isDisabled}
          title={
            isDisabled
              ? "Selecciona una cuenta para ver contextos disponibles"
              : "Añadir o gestionar contextos promocionales para esta apuesta"
          }
        >
          <Link2 className="h-3.5 w-3.5" />
          {hasLinkedContexts ? (
            <span className="ring-background absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-700 px-1 text-[10px] leading-none font-semibold text-white ring-2">
              {linkedContexts.length}
            </span>
          ) : null}
          <span className="sr-only">Contexto promocional</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[360px] p-3">
        <div className="space-y-3">
          <div>
            <div className="text-sm font-semibold">Contexto promocional</div>
            <p className="text-muted-foreground text-xs">
              Contextos vinculados a esta apuesta.
            </p>
          </div>

          {hasLinkedContexts ? (
            <div className="space-y-2">
              {linkedContexts.map((summary) => {
                const isCalculationTarget =
                  currentTarget === summary.targetParticipationKey;

                return (
                  <div
                    key={summary.key}
                    className="bg-muted/20 rounded-md border p-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">
                          {summary.label}
                        </div>
                        <div className="text-muted-foreground mt-0.5 text-[11px]">
                          {summary.description}
                        </div>
                      </div>
                      {isCalculationTarget ? (
                        <Badge className="bg-sky-700 text-white">
                          <Target className="h-3 w-3" />
                          Cálculo
                        </Badge>
                      ) : null}
                    </div>
                    <div className="mt-2 flex items-center justify-end gap-1">
                      {strategy.kind === "HEDGE" ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          disabled={isCalculationTarget}
                          onClick={() =>
                            markSummaryAsCalculationTarget(summary)
                          }
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Usar por cálculo
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-red-600"
                        onClick={() => removeContext(summary)}
                        title="Eliminar contexto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="sr-only">Eliminar contexto</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-muted-foreground rounded-md border border-dashed px-3 py-2 text-xs">
              Sin contexto promocional.
            </div>
          )}

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Vincular contexto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-5xl">
              <DialogHeader>
                <DialogTitle>Vincular contexto promocional</DialogTitle>
                <DialogDescription>
                  Elige una condición de calificación o un uso de recompensa
                  compatible con la cuenta de esta apuesta.
                </DialogDescription>
              </DialogHeader>

              <BetPromotionContextSelectorContent
                qualifyContexts={qualifyContexts}
                rewardUsageContexts={rewardUsageContexts}
                hasAvailableContexts={hasAvailableContexts}
                hasContext={hasContext}
                getQualifyContextKey={getQualifyContextKey}
                getRewardUsageContextKey={getRewardUsageContextKey}
                onSelectQualifyContext={(context) => {
                  addQualifyContextToLeg(legIndex, context);
                  setIsDialogOpen(false);
                }}
                onSelectRewardUsageContext={(context) => {
                  addRewardUsageContextToLeg(legIndex, context);
                  setIsDialogOpen(false);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </PopoverContent>
    </Popover>
  );
}
