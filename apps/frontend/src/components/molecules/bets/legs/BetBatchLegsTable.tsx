"use client";

import { betStatusOptions } from "@matbett/shared";
import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { DateTimeField, InputField, SelectField } from "@/components/atoms";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBetLegAccountingSync } from "@/hooks/domain/bets/useBetLegAccountingSync";
import { useBetLegCardLogic } from "@/hooks/domain/bets/useBetLegCardLogic";
import { useBetPromotionContextAssignment } from "@/hooks/domain/bets/useBetPromotionContextAssignment";
import type { BetBatchFormValues } from "@/hooks/useBetBatchForm";
import { cn } from "@/lib/utils";
import { getBetOperationBetSummary } from "@/utils/bets";
import {
  formatFixedPercentage,
  formatSignedCurrencyAmount,
  getSignedMetricToneClass,
} from "@/utils/formatters";
import { roundToCents } from "@/utils/numberHelpers";

import type { BookmakerAccountLike } from "../types";

import { BetLegAdjustmentActions } from "./BetLegAdjustmentSection";
import { BetLegPromotionContextAction } from "./BetLegPromotionContextAction";

type BetBatchLegsTableProps = {
  mode: "create" | "edit";
  bookmakerAccounts: BookmakerAccountLike[];
};

type BetBatchLegRowProps = BetBatchLegsTableProps & { legIndex: number };

const compactSelectClassName = "min-w-0";
const compactNumberClassName = "min-w-0";
const compactCurrencyClassName = "min-w-0";
const compactLegLabelClassName =
  "text-muted-foreground text-[10px] font-medium leading-none";
const hideFieldLabelClassName = "[&_label]:sr-only";
const desktopHeadClassName =
  "text-muted-foreground h-8 px-2 py-1.5 text-left text-[11px] font-semibold";
const desktopNumericHeadClassName = cn(desktopHeadClassName, "text-right");
const responsiveCellClassName =
  "grid grid-cols-[112px_minmax(0,1fr)] items-start gap-2 px-3 py-1.5 align-top whitespace-normal 2xl:table-cell 2xl:px-2 2xl:py-1.5";
const responsiveNumericCellClassName = cn(
  responsiveCellClassName,
  "2xl:text-right"
);

export function BetBatchLegsTable({
  mode,
  bookmakerAccounts,
}: BetBatchLegsTableProps) {
  const form = useFormContext<BetBatchFormValues>();
  const legs = useWatch({ control: form.control, name: "legs" }) ?? [];

  return (
    <section className="bg-card max-w-full min-w-0 overflow-hidden rounded-lg border">
      <div className="bg-muted/20 flex items-center justify-between gap-3 border-b px-3 py-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">Apuestas de la operación</h2>
        </div>
        <Badge variant="outline">
          {legs.length} apuesta{legs.length === 1 ? "" : "s"}
        </Badge>
      </div>

      <div className="px-3 py-2">
        <Table className="border-separate border-spacing-0 text-xs 2xl:table-fixed">
          <colgroup>
            <col className="2xl:w-[116px]" />
            <col className="2xl:w-[180px]" />
            <col />
            <col className="2xl:w-[72px]" />
            <col className="2xl:w-24" />
            <col className="2xl:w-16" />
            <col className="2xl:w-24" />
            <col className="2xl:w-24" />
            <col className="2xl:w-[84px]" />
            <col className="2xl:w-28" />
            <col className="2xl:w-[116px]" />
            <col className="2xl:w-24" />
          </colgroup>
          <TableHeader className="hidden 2xl:table-header-group">
            <TableRow className="border-border/70 bg-muted/40 hover:bg-muted/40">
              <TableHead className={desktopHeadClassName}>Apuesta</TableHead>
              <TableHead className={desktopHeadClassName}>Cuenta</TableHead>
              <TableHead className={desktopHeadClassName}>Selección</TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Cuota
              </TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Stake
              </TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Com.
              </TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Beneficio est.
              </TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Riesgo est.
              </TableHead>
              <TableHead className={desktopNumericHeadClassName}>
                Yield est.
              </TableHead>
              <TableHead className={desktopHeadClassName}>Estado</TableHead>
              <TableHead className={desktopHeadClassName}>Fecha</TableHead>
              <TableHead className={cn(desktopHeadClassName, "text-center")}>
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="block space-y-2 2xl:table-row-group 2xl:space-y-0">
            {legs.map((leg, legIndex) => (
              <BetBatchLegRow
                key={`${leg.betId ?? "new"}-${legIndex}`}
                legIndex={legIndex}
                mode={mode}
                bookmakerAccounts={bookmakerAccounts}
              />
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function BetBatchLegRow({
  legIndex,
  mode,
  bookmakerAccounts,
}: BetBatchLegRowProps) {
  const {
    leg,
    operation,
    strategy,
    bookmakerOptions,
    isSingleMatchedLayout,
    isMainLeg,
    derivedHedge1Selection,
    shouldRenderAdjustmentSection,
    legAdjustmentOptions,
    selectedAdjustment,
    setSelectedAdjustment,
  } = useBetLegCardLogic({
    legIndex,
    mode,
    bookmakerAccounts,
  });
  const form = useFormContext<BetBatchFormValues>();
  const events = useWatch({ control: form.control, name: "events" }) ?? [];
  const { removeContextsFromLeg } = useBetPromotionContextAssignment();
  const shouldRenderUnmatchedAdjustment =
    selectedAdjustment === "UNMATCHED" && leg?.legRole === "HEDGE1";
  const shouldRenderEnhancedOdds = (leg?.participations ?? []).some(
    (participation) =>
      participation.kind === "REWARD_USAGE" &&
      participation.rewardType === "ENHANCED_ODDS"
  );
  const shouldRenderSettlementFields =
    leg?.status === "WON" ||
    leg?.status === "LOST" ||
    leg?.status === "VOID" ||
    leg?.status === "CASHOUT";

  useBetLegAccountingSync({ legIndex, leg, strategy });

  useEffect(() => {
    if (!leg || !shouldRenderUnmatchedAdjustment) {
      return;
    }

    const matchedStake =
      leg.adjustment?.type === "UNMATCHED"
        ? leg.adjustment.matchedStake
        : leg.stake;
    const cancelledStake = roundToCents(Math.max(0, leg.stake - matchedStake));

    if (!leg.adjustment) {
      form.setValue(`legs.${legIndex}.adjustment`, {
        type: "UNMATCHED",
        matchedStake,
        cancelledStake,
        originalStake: leg.stake,
        activeStake: matchedStake,
        originalProfit: leg.profit,
        originalRisk: leg.risk,
        originalYield: leg.yield,
      });
      return;
    }

    if (leg.adjustment.type !== "UNMATCHED") {
      form.setValue(`legs.${legIndex}.adjustment`, {
        type: "UNMATCHED",
        matchedStake,
        cancelledStake,
        originalStake: leg.stake,
        activeStake: matchedStake,
        originalProfit: leg.profit,
        originalRisk: leg.risk,
        originalYield: leg.yield,
      });
      return;
    }

    if (leg.adjustment.cancelledStake !== cancelledStake) {
      form.setValue(
        `legs.${legIndex}.adjustment.cancelledStake`,
        cancelledStake
      );
    }
    if (leg.adjustment.originalStake !== leg.stake) {
      form.setValue(`legs.${legIndex}.adjustment.originalStake`, leg.stake);
    }
  }, [form, leg, legIndex, shouldRenderUnmatchedAdjustment]);

  if (!leg) {
    return null;
  }

  const roleSummary = getBetOperationBetSummary({
    index: legIndex,
    operation,
    role: leg.legRole,
    strategy,
  });

  const handleAccountChange = (nextBookmakerAccountId: string) => {
    const hasContexts = (leg.participations ?? []).length > 0;
    const isChangingAccount = nextBookmakerAccountId !== leg.bookmakerAccountId;

    if (!hasContexts || !isChangingAccount) {
      return;
    }

    const shouldUnlink = window.confirm(
      "Esta apuesta tiene contexto promocional vinculado. Si cambias la cuenta, se desvincularán esos contextos porque pueden dejar de ser compatibles."
    );

    if (shouldUnlink) {
      removeContextsFromLeg(legIndex);
      return;
    }

    form.setValue(
      `legs.${legIndex}.bookmakerAccountId`,
      leg.bookmakerAccountId,
      {
        shouldDirty: false,
      }
    );
  };

  return (
    <>
      <TableRow className="bg-background hover:bg-background 2xl:hover:bg-muted/20 block rounded-md border py-2 2xl:table-row 2xl:rounded-none 2xl:border-x-0 2xl:border-t-0 2xl:py-0">
        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Apuesta</MobileCellLabel>
          <div className="min-w-0">
            <Badge variant="outline" className="leading-none whitespace-nowrap">
              {roleSummary.label}
            </Badge>
            {shouldRenderEnhancedOdds ? (
              <Badge
                variant="secondary"
                className="ml-1 leading-none whitespace-nowrap"
              >
                Cuota mejorada
              </Badge>
            ) : null}
            <div
              className="text-muted-foreground mt-1 truncate text-[11px]"
              title={roleSummary.description}
            >
              {roleSummary.description}
            </div>
          </div>
        </TableCell>

        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Cuenta</MobileCellLabel>
          <SelectField<BetBatchFormValues>
            name={`legs.${legIndex}.bookmakerAccountId`}
            label="Cuenta"
            labelClassName={compactLegLabelClassName}
            options={bookmakerOptions}
            size="sm"
            required
            containerClassName={cn(
              compactSelectClassName,
              hideFieldLabelClassName
            )}
            onValueChange={handleAccountChange}
          />
        </TableCell>

        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Selección</MobileCellLabel>
          <SelectionCell
            legIndex={legIndex}
            events={events}
            operation={operation}
            legRole={leg.legRole}
            isSingleMatchedLayout={isSingleMatchedLayout}
            isMainLeg={isMainLeg}
            derivedHedge1Selection={derivedHedge1Selection}
            selections={leg.selections ?? []}
          />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Cuota</MobileCellLabel>
          <InputField<BetBatchFormValues>
            name={`legs.${legIndex}.odds`}
            label="Cuota"
            labelClassName={compactLegLabelClassName}
            type="number"
            min={0}
            step="any"
            size="sm"
            required
            treatZeroAsEmpty
            containerClassName={cn(
              compactNumberClassName,
              hideFieldLabelClassName
            )}
            inputClassName="text-right"
          />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Stake</MobileCellLabel>
          <InputField<BetBatchFormValues>
            name={`legs.${legIndex}.stake`}
            label={
              isSingleMatchedLayout && !isMainLeg ? "Stake prop." : "Stake"
            }
            labelClassName={compactLegLabelClassName}
            type="number"
            min={0}
            step={0.01}
            size="sm"
            required={isMainLeg || !isSingleMatchedLayout}
            treatZeroAsEmpty={isMainLeg || !isSingleMatchedLayout}
            containerClassName={cn(
              compactCurrencyClassName,
              hideFieldLabelClassName,
              isSingleMatchedLayout && !isMainLeg && "rounded-md bg-sky-50/70"
            )}
            inputClassName={cn(
              "text-right",
              isSingleMatchedLayout &&
                !isMainLeg &&
                "border-sky-300 bg-white font-semibold text-sky-900"
            )}
          />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Com.</MobileCellLabel>
          <InputField<BetBatchFormValues>
            name={`legs.${legIndex}.commission`}
            label="Com. %"
            labelClassName={compactLegLabelClassName}
            type="number"
            min={0}
            step={0.01}
            size="sm"
            containerClassName={cn(
              compactNumberClassName,
              hideFieldLabelClassName
            )}
            inputClassName="text-right"
          />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Beneficio estimado</MobileCellLabel>
          <MetricCell value={leg.profit} format="number" />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Riesgo estimado</MobileCellLabel>
          <MetricCell value={leg.risk} format="number" />
        </TableCell>

        <TableCell className={responsiveNumericCellClassName}>
          <MobileCellLabel>Yield estimado</MobileCellLabel>
          <MetricCell value={leg.yield} format="percentage" />
        </TableCell>

        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Estado</MobileCellLabel>
          <SelectField<BetBatchFormValues>
            name={`legs.${legIndex}.status`}
            label="Estado"
            labelClassName={compactLegLabelClassName}
            options={betStatusOptions}
            size="sm"
            containerClassName={cn("min-w-0", hideFieldLabelClassName)}
          />
        </TableCell>

        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Fecha</MobileCellLabel>
          <DateTimeField<BetBatchFormValues>
            name={`legs.${legIndex}.placedAt`}
            label="Fecha"
            labelClassName={compactLegLabelClassName}
            size="sm"
            containerClassName={cn("min-w-0", hideFieldLabelClassName)}
          />
        </TableCell>

        <TableCell className={responsiveCellClassName}>
          <MobileCellLabel>Acciones</MobileCellLabel>
          <div className="flex items-center gap-1 2xl:justify-center">
            <BetLegPromotionContextAction
              legIndex={legIndex}
              bookmakerAccountId={leg.bookmakerAccountId}
            />
            {shouldRenderAdjustmentSection ? (
              <BetLegAdjustmentActions
                options={legAdjustmentOptions}
                value={selectedAdjustment}
                onValueChange={setSelectedAdjustment}
              />
            ) : null}
          </div>
        </TableCell>
      </TableRow>
      <TableRow className="bg-muted/10 hover:bg-muted/10 block rounded-md border border-dashed 2xl:table-row 2xl:rounded-none 2xl:border-x-0 2xl:border-t-0">
        <TableCell colSpan={12} className="px-3 py-2">
          <div className="grid max-w-4xl grid-cols-1 gap-2 sm:grid-cols-[repeat(3,minmax(0,120px))_minmax(0,140px)_minmax(0,150px)] sm:items-end">
            <InputField<BetBatchFormValues>
              name={`legs.${legIndex}.stakeAllocation.real`}
              label="Stake real"
              labelClassName={compactLegLabelClassName}
              type="number"
              min={0}
              step={0.01}
              size="sm"
              containerClassName="min-w-0"
              inputClassName="text-right"
            />
            <InputField<BetBatchFormValues>
              name={`legs.${legIndex}.stakeAllocation.bonus`}
              label="Stake bono"
              labelClassName={compactLegLabelClassName}
              type="number"
              min={0}
              step={0.01}
              size="sm"
              containerClassName="min-w-0"
              inputClassName="text-right"
            />
            <InputField<BetBatchFormValues>
              name={`legs.${legIndex}.stakeAllocation.freebet`}
              label="Stake freebet"
              labelClassName={compactLegLabelClassName}
              type="number"
              min={0}
              step={0.01}
              size="sm"
              containerClassName="min-w-0"
              inputClassName="text-right"
            />
            {shouldRenderSettlementFields ? (
              <>
                <InputField<BetBatchFormValues>
                  name={`legs.${legIndex}.actualProfit`}
                  label="Resultado real"
                  labelClassName={compactLegLabelClassName}
                  type="number"
                  step={0.01}
                  size="sm"
                  containerClassName="min-w-0"
                  inputClassName="text-right"
                />
                <DateTimeField<BetBatchFormValues>
                  name={`legs.${legIndex}.settledAt`}
                  label="Fecha liquidación"
                  labelClassName={compactLegLabelClassName}
                  size="sm"
                  containerClassName="min-w-0"
                />
              </>
            ) : (
              <div className="text-muted-foreground pb-1 text-xs sm:col-span-2">
                El resultado real se registra al cerrar la apuesta.
              </div>
            )}
          </div>
        </TableCell>
      </TableRow>
      {shouldRenderEnhancedOdds ? (
        <TableRow className="block rounded-md border border-dashed bg-sky-50/40 hover:bg-sky-50/40 2xl:table-row 2xl:rounded-none 2xl:border-x-0 2xl:border-t-0">
          <TableCell colSpan={12} className="px-3 py-2">
            <div className="grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-[minmax(0,160px)_minmax(0,1fr)] sm:items-end">
              <InputField<BetBatchFormValues>
                name={`legs.${legIndex}.enhancedOdds.originalOdds`}
                label="Cuota original"
                labelClassName={compactLegLabelClassName}
                type="number"
                min={0}
                step="any"
                size="sm"
                required
                treatZeroAsEmpty
                containerClassName="min-w-0"
                inputClassName="text-right"
              />
              <div className="text-muted-foreground pb-1 text-xs">
                La columna Cuota contiene la cuota mejorada efectiva usada en el
                cálculo.
              </div>
            </div>
          </TableCell>
        </TableRow>
      ) : null}
      {shouldRenderUnmatchedAdjustment ? (
        <TableRow className="bg-muted/15 hover:bg-muted/15 block rounded-md border border-dashed 2xl:table-row 2xl:rounded-none 2xl:border-x-0 2xl:border-t-0">
          <TableCell colSpan={12} className="px-3 py-2">
            <div className="grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-[minmax(0,160px)_minmax(0,160px)_minmax(0,1fr)] sm:items-end">
              <InputField<BetBatchFormValues>
                name={`legs.${legIndex}.adjustment.matchedStake`}
                label="Stake igualado"
                labelClassName={compactLegLabelClassName}
                type="number"
                min={0}
                max={leg.stake}
                step={0.01}
                size="sm"
                required
                containerClassName="min-w-0"
                inputClassName="text-right"
                onValueChange={(value) => {
                  const matchedStake =
                    typeof value === "number" && Number.isFinite(value)
                      ? value
                      : 0;
                  form.setValue(
                    `legs.${legIndex}.adjustment.cancelledStake`,
                    roundToCents(Math.max(0, leg.stake - matchedStake))
                  );
                  form.setValue(
                    `legs.${legIndex}.adjustment.activeStake`,
                    matchedStake
                  );
                }}
              />
              <InputField<BetBatchFormValues>
                name={`legs.${legIndex}.adjustment.cancelledStake`}
                label="Stake cancelado"
                labelClassName={compactLegLabelClassName}
                type="number"
                min={0}
                step={0.01}
                size="sm"
                readOnly
                containerClassName="min-w-0"
                inputClassName="text-right"
              />
              <div className="text-muted-foreground pb-1 text-xs">
                La nueva cuota se introduce en la fila de ajuste.
              </div>
            </div>
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

function SelectionCell({
  legIndex,
  events,
  operation,
  legRole,
  isSingleMatchedLayout,
  isMainLeg,
  derivedHedge1Selection,
  selections,
}: {
  legIndex: number;
  events: BetBatchFormValues["events"];
  operation: BetBatchFormValues["operation"];
  legRole: BetBatchFormValues["legs"][number]["legRole"];
  isSingleMatchedLayout: boolean;
  isMainLeg: boolean;
  derivedHedge1Selection: string;
  selections: BetBatchFormValues["legs"][number]["selections"];
}) {
  if (isSingleMatchedLayout && !isMainLeg) {
    return (
      <div className="min-w-0">
        <div
          className="bg-muted/25 flex h-8 items-center truncate rounded-md border px-2 text-xs"
          title={
            derivedHedge1Selection || "Se deriva desde la apuesta principal"
          }
        >
          {derivedHedge1Selection || "Se deriva desde la apuesta principal"}
        </div>
      </div>
    );
  }

  if (selections.length > 1) {
    return (
      <div className="min-w-0 space-y-1">
        {selections.map((selection, selectionIndex) => {
          const eventName =
            events[selection.eventIndex]?.eventName?.trim() ||
            `Evento ${selection.eventIndex + 1}`;
          const showSelectionOdds =
            operation?.lineMode !== "SINGLE" &&
            (legRole === "MAIN" || legRole === undefined);

          return (
            <div
              key={`${selection.eventIndex}-${selectionIndex}`}
              className="grid min-w-0 grid-cols-[58px_minmax(0,1fr)_48px] items-start gap-1"
            >
              <div
                className="bg-muted/25 text-muted-foreground flex h-8 items-center truncate rounded-md border px-2 text-[11px] font-medium"
                title={eventName}
              >
                {eventName}
              </div>
              <InputField<BetBatchFormValues>
                name={`legs.${legIndex}.selections.${selectionIndex}.selection`}
                label={eventName}
                labelClassName="sr-only"
                placeholder="Selección"
                size="sm"
                required
                containerClassName="min-w-0"
                inputClassName="truncate"
              />
              {showSelectionOdds ? (
                <InputField<BetBatchFormValues>
                  name={`legs.${legIndex}.selections.${selectionIndex}.odds`}
                  label="Cuota"
                  labelClassName="sr-only"
                  placeholder="Cuota"
                  type="number"
                  min={0}
                  step="any"
                  size="sm"
                  required
                  treatZeroAsEmpty
                  containerClassName="min-w-0"
                  inputClassName="text-right"
                />
              ) : (
                <div />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <InputField<BetBatchFormValues>
      name={`legs.${legIndex}.selections.0.selection`}
      label="Selección"
      labelClassName={compactLegLabelClassName}
      size="sm"
      required
      containerClassName={cn("min-w-0", hideFieldLabelClassName)}
      placeholder="Selección"
      inputClassName="truncate"
    />
  );
}

function MetricCell({
  value,
  format,
}: {
  value: number | undefined;
  format: "number" | "percentage";
}) {
  const safeValue = value ?? 0;

  return (
    <div
      className={cn(
        "flex h-8 min-w-0 items-center justify-end text-xs font-semibold tabular-nums",
        getSignedMetricToneClass(safeValue)
      )}
    >
      {format === "percentage"
        ? formatFixedPercentage(safeValue)
        : formatSignedCurrencyAmount(safeValue)}
    </div>
  );
}

function MobileCellLabel({ children }: { children: string }) {
  return (
    <span className="text-muted-foreground pt-2 text-[11px] font-medium 2xl:sr-only">
      {children}
    </span>
  );
}
