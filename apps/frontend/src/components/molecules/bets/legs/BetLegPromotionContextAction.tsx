"use client";

import {
  getLabel,
  qualifyConditionTypeOptions,
  rewardTypeOptions,
} from "@matbett/shared";
import { CheckCircle2, Gift, Link2, Plus, Target, Trash2 } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAvailableBetPromotionContexts } from "@/hooks/api/useBets";
import { useBetPromotionContextAssignment } from "@/hooks/domain/bets/useBetPromotionContextAssignment";
import { cn } from "@/lib/utils";
import { formatPhaseContextLabel } from "@/utils/formatters";

type BetLegPromotionContextActionProps = {
  legIndex: number;
  bookmakerAccountId: string | undefined;
};

function formatRewardSummary(
  rewards: Array<{ rewardType: string; phaseName: string }>,
  promotionName: string
) {
  return rewards
    .map((reward) =>
      [
        getLabel(rewardTypeOptions, reward.rewardType),
        formatPhaseContextLabel({
          phaseName: reward.phaseName,
          promotionName,
        }),
      ]
        .filter(Boolean)
        .join(" · ")
    )
    .join(", ");
}

const contextDialogHeadClassName =
  "text-muted-foreground h-auto px-3 py-2 text-left text-xs font-medium uppercase tracking-[0.04em]";
const contextDialogCellClassName = "px-3 py-2 align-top";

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

              <div className="max-h-[560px] overflow-auto rounded-md border">
                <Table
                  containerClassName="overflow-visible"
                  className="w-full table-fixed text-sm"
                >
                  <colgroup>
                    <col className="w-[170px]" />
                    <col className="w-[22%]" />
                    <col className="w-[22%]" />
                    <col />
                    <col className="w-[108px]" />
                  </colgroup>
                  <TableHeader className="bg-muted/50">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className={contextDialogHeadClassName}>
                        Contexto
                      </TableHead>
                      <TableHead className={contextDialogHeadClassName}>
                        Promoción
                      </TableHead>
                      <TableHead className={contextDialogHeadClassName}>
                        Recompensa
                      </TableHead>
                      <TableHead className={contextDialogHeadClassName}>
                        Detalle
                      </TableHead>
                      <TableHead
                        className={cn(contextDialogHeadClassName, "text-right")}
                      />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {qualifyContexts.map((context) => {
                      const contextKey = getQualifyContextKey(context);
                      const isAlreadyLinked = hasContext(contextKey);

                      return (
                        <TableRow
                          key={context.qualifyConditionId}
                          className="border-t"
                        >
                          <TableCell className={contextDialogCellClassName}>
                            <Badge variant="outline">
                              Condición de calificación
                            </Badge>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "font-medium"
                            )}
                          >
                            <div
                              className="min-w-0 truncate"
                              title={context.promotionName}
                            >
                              {context.promotionName}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-muted-foreground"
                            )}
                          >
                            <div
                              className="min-w-0 truncate"
                              title={formatRewardSummary(
                                context.rewards,
                                context.promotionName
                              )}
                            >
                              {formatRewardSummary(
                                context.rewards,
                                context.promotionName
                              )}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-muted-foreground"
                            )}
                          >
                            <div className="text-foreground truncate font-medium">
                              {getLabel(
                                qualifyConditionTypeOptions,
                                context.qualifyConditionType
                              )}
                            </div>
                            <div className="truncate">
                              {context.description ||
                                "Sin descripción registrada"}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-right"
                            )}
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isAlreadyLinked}
                              onClick={() => {
                                addQualifyContextToLeg(legIndex, context);
                                setIsDialogOpen(false);
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" />
                              {isAlreadyLinked ? "Vinculado" : "Vincular"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}

                    {rewardUsageContexts.map((context) => {
                      const contextKey = getRewardUsageContextKey(context);
                      const isAlreadyLinked = hasContext(contextKey);

                      return (
                        <TableRow
                          key={context.usageTrackingId}
                          className="border-t"
                        >
                          <TableCell className={contextDialogCellClassName}>
                            <Badge variant="outline">Uso de recompensa</Badge>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "font-medium"
                            )}
                          >
                            <div
                              className="min-w-0 truncate"
                              title={context.promotionName}
                            >
                              {context.promotionName}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-muted-foreground"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-1.5">
                              <Gift className="h-3.5 w-3.5" />
                              <span className="min-w-0 truncate">
                                {getLabel(
                                  rewardTypeOptions,
                                  context.rewardType
                                )}{" "}
                                · {context.rewardValue}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-muted-foreground"
                            )}
                          >
                            <div className="min-w-0 truncate">
                              {formatPhaseContextLabel({
                                phaseName: context.phaseName,
                                promotionName: context.promotionName,
                              }) ?? "Sin fase"}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              contextDialogCellClassName,
                              "text-right"
                            )}
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isAlreadyLinked}
                              onClick={() => {
                                addRewardUsageContextToLeg(legIndex, context);
                                setIsDialogOpen(false);
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" />
                              {isAlreadyLinked ? "Vinculado" : "Vincular"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}

                    {!hasAvailableContexts ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell
                          className="text-muted-foreground px-3 py-8 text-center"
                          colSpan={5}
                        >
                          No hay condiciones ni recompensas disponibles para la
                          cuenta seleccionada en esta apuesta.
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </TableBody>
                </Table>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </PopoverContent>
    </Popover>
  );
}
