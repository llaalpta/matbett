"use client";

import {
  betParticipationKindOptions,
  betStatusOptions,
  getLabel,
  getScenarioNaturalLabel,
  hedgeModeOptions,
  optionsOptions,
  rewardTypeOptions,
  strategyKindOptions,
  strategyTypeOptions,
  type BetRegistrationBatch,
} from "@matbett/shared";
import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { compactTableCellClassName } from "@/components/ui/table-cell-layout";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { cn } from "@/lib/utils";
import { getBetLineModeLabel, getBetOperationBetSummary } from "@/utils/bets";
import { formatBookmakerAccountLabel } from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedNumber,
  formatFixedPercentage,
  formatSignedCurrencyAmount,
  formatTime,
} from "@/utils/formatters";

import { BetMetricValue } from "./BetMetricValue";

type Participation =
  BetRegistrationBatch["legs"][number]["participations"][number];

const tableHeadClassName =
  "text-muted-foreground h-auto border-l border-border/30 px-2 py-1.5 text-left text-[11px] font-medium tracking-[0.03em] first:border-l-0";
const numericHeadClassName = cn(tableHeadClassName, "text-right");
const tableCellClassName =
  "border-l border-border/30 px-2 py-1.5 align-top first:border-l-0";

function getBatchPresentation(batch: BetRegistrationBatch) {
  const scenarioLabel = batch.scenarioId
    ? getScenarioNaturalLabel(batch.scenarioId)
    : null;
  const firstEvent = batch.events[0];
  const eventSummary = firstEvent
    ? `${firstEvent.eventName}${firstEvent.marketName ? ` · ${firstEvent.marketName}` : ""}`
    : "Sin evento";

  return {
    title: scenarioLabel?.primary ?? "Operación de apuestas",
    subtitle: scenarioLabel
      ? `${scenarioLabel.secondary} · ${eventSummary}`
      : eventSummary,
  };
}

function getStrategySummary(batch: BetRegistrationBatch) {
  if (batch.strategy.kind === "NONE") {
    return getLabel(strategyKindOptions, batch.strategy.kind);
  }

  return [
    getLabel(strategyTypeOptions, batch.strategy.strategyType),
    getLabel(hedgeModeOptions, batch.strategy.mode),
  ].join(" · ");
}

function getScenarioSummary(batch: BetRegistrationBatch) {
  if (!batch.scenarioId) {
    return "Sin escenario";
  }

  const scenarioLabel = getScenarioNaturalLabel(batch.scenarioId);

  return `${scenarioLabel.primary} · ${scenarioLabel.secondary}`;
}

function getParticipationLabel(participation: Participation) {
  const kind = getLabel(betParticipationKindOptions, participation.kind);
  const reward = participation.rewardType
    ? getLabel(rewardTypeOptions, participation.rewardType)
    : "Recompensa";

  return `${kind} · ${reward}`;
}

function MobileDetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-muted-foreground text-[10px] font-medium tracking-[0.06em] uppercase">
        {label}
      </div>
      <div className="mt-0.5 truncate text-xs" title={value}>
        {value}
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-muted-foreground text-[11px] font-medium tracking-[0.06em] uppercase">
        {label}
      </div>
      <div className="mt-1 truncate text-sm" title={value}>
        {value}
      </div>
    </div>
  );
}

function EventMobileCard({
  event,
  index,
}: {
  event: BetRegistrationBatch["events"][number];
  index: number;
}) {
  return (
    <div className="bg-background rounded-md border p-3 text-xs">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-muted-foreground text-[10px] font-medium tracking-[0.06em] uppercase">
            Evento {index + 1}
          </div>
          <div className="truncate font-medium" title={event.eventName}>
            {event.eventName}
          </div>
        </div>
        <div className="text-muted-foreground text-right whitespace-nowrap">
          {event.eventDate ? formatDate(event.eventDate) : "-"}
          <div>{event.eventDate ? formatTime(event.eventDate) : "-"}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <MobileDetailItem label="Mercado" value={event.marketName} />
        <MobileDetailItem
          label="Opciones"
          value={getLabel(optionsOptions, event.eventOptions)}
        />
      </div>
    </div>
  );
}

function LegMobileCard({
  leg,
  index,
  operation,
  strategy,
  accountLabel,
}: {
  leg: BetRegistrationBatch["legs"][number];
  index: number;
  operation: BetRegistrationBatch["operation"];
  strategy: BetRegistrationBatch["strategy"];
  accountLabel: string;
}) {
  const roleSummary = getBetOperationBetSummary({
    index,
    operation,
    role: leg.legRole,
    strategy,
  });
  const context =
    leg.participations.length > 0
      ? leg.participations.map(getParticipationLabel).join(" · ")
      : "Sin promoción";
  const selectionSummary = leg.selections
    .map((selection) => {
      const oddsLabel = selection.odds
        ? ` · ${formatFixedNumber(selection.odds)}`
        : "";

      return `Evento ${selection.eventIndex + 1}: ${selection.selection}${oddsLabel}`;
    })
    .join(" · ");

  return (
    <div className="bg-background rounded-md border p-3 text-xs">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-medium">{roleSummary.label}</div>
          <div
            className="text-muted-foreground truncate"
            title={roleSummary.description}
          >
            {roleSummary.description}
          </div>
        </div>
        <StatusBadge
          status={leg.status}
          label={getLabel(betStatusOptions, leg.status)}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <MobileDetailItem label="Cuenta" value={accountLabel} />
        <MobileDetailItem label="Selección" value={selectionSummary || "-"} />
        <MobileDetailItem
          label="Stake"
          value={formatCurrencyAmount(leg.stake)}
        />
        <MobileDetailItem label="Cuota" value={formatFixedNumber(leg.odds)} />
        <MobileDetailItem
          label="Beneficio est."
          value={formatSignedCurrencyAmount(leg.profit)}
        />
        <MobileDetailItem
          label="Riesgo est."
          value={formatSignedCurrencyAmount(leg.risk)}
        />
        <MobileDetailItem
          label="Yield est."
          value={formatFixedPercentage(leg.yield)}
        />
        <MobileDetailItem label="Contexto" value={context} />
      </div>
    </div>
  );
}

export function BetBatchDetailPageContent({
  batch,
}: {
  batch: BetRegistrationBatch;
}) {
  const batchPresentation = getBatchPresentation(batch);
  const { data: bookmakerAccountsData } = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 100,
  });
  const bookmakerAccountLabelById = useMemo(
    () =>
      new Map(
        (bookmakerAccountsData?.data ?? []).map((account) => [
          account.id,
          formatBookmakerAccountLabel(account),
        ])
      ),
    [bookmakerAccountsData]
  );

  return (
    <PageContent>
      <PageHeader
        eyebrow="Operaciones de apuestas"
        title={batchPresentation.title}
        description={batchPresentation.subtitle}
        actions={
          <>
            <Link href="/bets/batches">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a operaciones
              </Button>
            </Link>
            <Link href={`/bets/${batch.id}`}>
              <Button>
                <Pencil className="mr-2 h-4 w-4" />
                Editar operación
              </Button>
            </Link>
          </>
        }
        meta={
          <>
            <span>{formatDate(batch.createdAt)}</span>
            <span>{formatTime(batch.createdAt)}</span>
            <span>{batch.legs.length} apuestas</span>
          </>
        }
      />

      <FormSectionCard
        title="Configuración de la operación"
        description="Escenario, cobertura y resultado estimado registrado para esta operación."
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <DetailItem
            label="Formato"
            value={getBetLineModeLabel(batch.operation.lineMode)}
          />
          <DetailItem label="Cobertura" value={getStrategySummary(batch)} />
          <DetailItem label="Escenario" value={getScenarioSummary(batch)} />
          <DetailItem
            label="Beneficio estimado"
            value={formatSignedCurrencyAmount(batch.profit)}
          />
          <DetailItem
            label="Riesgo estimado"
            value={formatSignedCurrencyAmount(batch.risk)}
          />
          <DetailItem
            label="Yield estimado"
            value={formatFixedPercentage(batch.yield)}
          />
        </div>
      </FormSectionCard>

      <FormSectionCard
        title={`Evento${batch.events.length > 1 ? "s" : ""} de la operación`}
        description="Mercados y selecciones base que contextualizan las apuestas registradas."
      >
        <div className="space-y-2 md:hidden">
          {batch.events.map((event, index) => (
            <EventMobileCard
              key={`${event.eventName}-${index}-mobile`}
              event={event}
              index={index}
            />
          ))}
        </div>
        <Table
          className="min-w-full table-fixed text-xs"
          containerClassName="hidden md:block"
        >
          <colgroup>
            <col />
            <col />
            <col className="w-[128px]" />
            <col className="w-[96px]" />
            <col className="w-[80px]" />
          </colgroup>
          <TableHeader className="bg-muted/25">
            <TableRow className="border-b hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Evento</TableHead>
              <TableHead className={tableHeadClassName}>Mercado</TableHead>
              <TableHead className={tableHeadClassName}>Opciones</TableHead>
              <TableHead className={tableHeadClassName}>Fecha</TableHead>
              <TableHead className={tableHeadClassName}>Hora</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batch.events.map((event, index) => (
              <TableRow
                key={`${event.eventName}-${index}`}
                className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
              >
                <TableCell className={tableCellClassName}>
                  <div
                    className="min-w-0 truncate font-medium"
                    title={event.eventName}
                  >
                    {event.eventName}
                  </div>
                </TableCell>
                <TableCell className={tableCellClassName}>
                  <div className="min-w-0 truncate" title={event.marketName}>
                    {event.marketName}
                  </div>
                </TableCell>
                <TableCell className={tableCellClassName}>
                  {getLabel(optionsOptions, event.eventOptions)}
                </TableCell>
                <TableCell className={tableCellClassName}>
                  <div className={compactTableCellClassName("date")}>
                    {event.eventDate ? formatDate(event.eventDate) : "-"}
                  </div>
                </TableCell>
                <TableCell className={tableCellClassName}>
                  <div className={compactTableCellClassName("time")}>
                    {event.eventDate ? formatTime(event.eventDate) : "-"}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </FormSectionCard>

      <FormSectionCard
        title="Apuestas de la operación"
        description="Vista plana de las apuestas registradas dentro de esta operación."
      >
        <div className="space-y-2 xl:hidden">
          {batch.legs.map((leg, index) => {
            const accountLabel =
              bookmakerAccountLabelById.get(leg.bookmakerAccountId) ??
              leg.bookmakerAccountId;

            return (
              <LegMobileCard
                key={`${leg.id}-mobile`}
                leg={leg}
                index={index}
                operation={batch.operation}
                strategy={batch.strategy}
                accountLabel={accountLabel}
              />
            );
          })}
        </div>
        <Table
          className="min-w-full table-fixed text-xs"
          containerClassName="hidden xl:block"
        >
          <colgroup>
            <col className="w-[180px]" />
            <col className="w-[18%]" />
            <col className="w-[112px]" />
            <col />
            <col className="w-[96px]" />
            <col className="w-[72px]" />
            <col className="w-[96px]" />
            <col className="w-[96px]" />
            <col className="w-[84px]" />
            <col className="w-[18%]" />
          </colgroup>
          <TableHeader className="bg-muted/25">
            <TableRow className="border-b hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Apuesta</TableHead>
              <TableHead className={tableHeadClassName}>Cuenta</TableHead>
              <TableHead className={tableHeadClassName}>Estado</TableHead>
              <TableHead className={tableHeadClassName}>Selección</TableHead>
              <TableHead className={numericHeadClassName}>Stake</TableHead>
              <TableHead className={numericHeadClassName}>Cuota</TableHead>
              <TableHead className={numericHeadClassName}>
                Beneficio est.
              </TableHead>
              <TableHead className={numericHeadClassName}>
                Riesgo est.
              </TableHead>
              <TableHead className={numericHeadClassName}>Yield est.</TableHead>
              <TableHead className={tableHeadClassName}>Contexto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batch.legs.map((leg, index) => {
              const roleSummary = getBetOperationBetSummary({
                index,
                operation: batch.operation,
                role: leg.legRole,
                strategy: batch.strategy,
              });
              const accountLabel =
                bookmakerAccountLabelById.get(leg.bookmakerAccountId) ??
                leg.bookmakerAccountId;

              return (
                <TableRow
                  key={leg.id}
                  className="border-border/50 hover:bg-muted/20 border-b last:border-b-0"
                >
                  <TableCell className={tableCellClassName}>
                    <div className="min-w-0">
                      <div className="font-medium">{roleSummary.label}</div>
                      <div className="text-muted-foreground text-[11px]">
                        {roleSummary.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <div className="min-w-0 truncate" title={accountLabel}>
                      {accountLabel}
                    </div>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge
                      status={leg.status}
                      label={getLabel(betStatusOptions, leg.status)}
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <div className="min-w-0 space-y-1">
                      {leg.selections.map((selection, selectionIndex) => (
                        <div
                          key={`${selection.eventIndex}-${selectionIndex}`}
                          className="truncate"
                          title={selection.selection}
                        >
                          Evento {selection.eventIndex + 1}:{" "}
                          {selection.selection}
                          {selection.odds
                            ? ` · ${formatFixedNumber(selection.odds)}`
                            : ""}
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <BetMetricValue
                      value={formatCurrencyAmount(leg.stake)}
                      className={compactTableCellClassName("money")}
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <BetMetricValue
                      value={formatFixedNumber(leg.odds)}
                      className={compactTableCellClassName("odds")}
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <BetMetricValue
                      value={formatSignedCurrencyAmount(leg.profit)}
                      tone={
                        leg.profit > 0
                          ? "positive"
                          : leg.profit < 0
                            ? "negative"
                            : "neutral"
                      }
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <BetMetricValue
                      value={formatSignedCurrencyAmount(leg.risk)}
                      tone={
                        leg.risk < 0
                          ? "negative"
                          : leg.risk > 0
                            ? "positive"
                            : "neutral"
                      }
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <BetMetricValue
                      value={formatFixedPercentage(leg.yield)}
                      className={compactTableCellClassName("percent")}
                    />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <div className="min-w-0 space-y-1">
                      {leg.participations.length > 0 ? (
                        leg.participations.map((participation) => (
                          <div
                            key={participation.id}
                            className="truncate"
                            title={getParticipationLabel(participation)}
                          >
                            {getParticipationLabel(participation)}
                          </div>
                        ))
                      ) : (
                        <span className="text-muted-foreground">
                          Sin promoción
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </FormSectionCard>
    </PageContent>
  );
}
