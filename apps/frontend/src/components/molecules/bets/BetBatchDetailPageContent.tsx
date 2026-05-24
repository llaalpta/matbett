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
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FormSectionCard } from "@/components/ui/form-section-card";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { dataTableColumnMeta } from "@/components/ui/table-cell-layout";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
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
type BatchEvent = BetRegistrationBatch["events"][number];
type BatchLeg = BetRegistrationBatch["legs"][number];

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
  const eventColumns = useMemo<Array<ColumnDef<BatchEvent>>>(
    () => [
      {
        id: "event",
        header: "Evento",
        meta: { table: dataTableColumnMeta("identity") },
        cell: ({ row }) => (
          <div
            className="min-w-0 truncate font-medium"
            title={row.original.eventName}
          >
            {row.original.eventName}
          </div>
        ),
      },
      {
        id: "market",
        header: "Mercado",
        meta: { table: dataTableColumnMeta("description") },
        cell: ({ row }) => (
          <div className="min-w-0 truncate" title={row.original.marketName}>
            {row.original.marketName}
          </div>
        ),
      },
      {
        id: "options",
        header: "Opciones",
        meta: { table: dataTableColumnMeta("description", { minWidth: 128 }) },
        cell: ({ row }) => getLabel(optionsOptions, row.original.eventOptions),
      },
      {
        id: "date",
        header: "Fecha",
        meta: { table: dataTableColumnMeta("date") },
        cell: ({ row }) =>
          row.original.eventDate ? formatDate(row.original.eventDate) : "-",
      },
      {
        id: "time",
        header: "Hora",
        meta: { table: dataTableColumnMeta("time") },
        cell: ({ row }) =>
          row.original.eventDate ? formatTime(row.original.eventDate) : "-",
      },
    ],
    []
  );
  const legColumns = useMemo<Array<ColumnDef<BatchLeg>>>(
    () => [
      {
        id: "bet",
        header: "Apuesta",
        meta: { table: dataTableColumnMeta("identity") },
        cell: ({ row }) => {
          const roleSummary = getBetOperationBetSummary({
            index: row.index,
            operation: batch.operation,
            role: row.original.legRole,
            strategy: batch.strategy,
          });

          return (
            <div className="min-w-0">
              <div className="font-medium">{roleSummary.label}</div>
              <div className="text-muted-foreground truncate text-[11px]">
                {roleSummary.description}
              </div>
            </div>
          );
        },
      },
      {
        id: "account",
        header: "Cuenta",
        meta: { table: dataTableColumnMeta("description", { minWidth: 150 }) },
        cell: ({ row }) => {
          const accountLabel =
            bookmakerAccountLabelById.get(row.original.bookmakerAccountId) ??
            row.original.bookmakerAccountId;

          return (
            <div className="min-w-0 truncate" title={accountLabel}>
              {accountLabel}
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Estado",
        meta: { table: dataTableColumnMeta("status") },
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            label={getLabel(betStatusOptions, row.original.status)}
          />
        ),
      },
      {
        id: "selection",
        header: "Selección",
        meta: { table: dataTableColumnMeta("description", { weight: 1.5 }) },
        cell: ({ row }) => (
          <div className="min-w-0 space-y-1">
            {row.original.selections.map((selection, selectionIndex) => (
              <div
                key={`${selection.eventIndex}-${selectionIndex}`}
                className="truncate"
                title={selection.selection}
              >
                Evento {selection.eventIndex + 1}: {selection.selection}
                {selection.odds
                  ? ` · ${formatFixedNumber(selection.odds)}`
                  : ""}
              </div>
            ))}
          </div>
        ),
      },
      {
        id: "stake",
        header: "Stake",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue value={formatCurrencyAmount(row.original.stake)} />
        ),
      },
      {
        id: "odds",
        header: "Cuota",
        meta: { table: dataTableColumnMeta("odds") },
        cell: ({ row }) => (
          <BetMetricValue value={formatFixedNumber(row.original.odds)} />
        ),
      },
      {
        id: "profit",
        header: "Beneficio est.",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatSignedCurrencyAmount(row.original.profit)}
            tone={
              row.original.profit > 0
                ? "positive"
                : row.original.profit < 0
                  ? "negative"
                  : "neutral"
            }
          />
        ),
      },
      {
        id: "risk",
        header: "Riesgo est.",
        meta: { table: dataTableColumnMeta("money") },
        cell: ({ row }) => (
          <BetMetricValue
            value={formatSignedCurrencyAmount(row.original.risk)}
            tone={
              row.original.risk < 0
                ? "negative"
                : row.original.risk > 0
                  ? "positive"
                  : "neutral"
            }
          />
        ),
      },
      {
        id: "yield",
        header: "Yield est.",
        meta: { table: dataTableColumnMeta("percent") },
        cell: ({ row }) => (
          <BetMetricValue value={formatFixedPercentage(row.original.yield)} />
        ),
      },
      {
        id: "context",
        header: "Contexto",
        meta: { table: dataTableColumnMeta("description", { minWidth: 160 }) },
        cell: ({ row }) => (
          <div className="min-w-0 space-y-1">
            {row.original.participations.length > 0 ? (
              row.original.participations.map((participation) => (
                <div
                  key={participation.id}
                  className="truncate"
                  title={getParticipationLabel(participation)}
                >
                  {getParticipationLabel(participation)}
                </div>
              ))
            ) : (
              <span className="text-muted-foreground">Sin promoción</span>
            )}
          </div>
        ),
      },
    ],
    [batch.operation, batch.strategy, bookmakerAccountLabelById]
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
        <DataTable
          columns={eventColumns}
          data={batch.events}
          getRowId={(event, index) => `${event.eventName}-${index}`}
          variant="embedded"
          surface="plain"
          mobileBreakpoint="md"
          showFooter={false}
          renderMobileRow={(row) => (
            <EventMobileCard
              key={`${row.original.eventName}-${row.index}-mobile`}
              event={row.original}
              index={row.index}
            />
          )}
        />
      </FormSectionCard>

      <FormSectionCard
        title="Apuestas de la operación"
        description="Vista plana de las apuestas registradas dentro de esta operación."
      >
        <DataTable
          columns={legColumns}
          data={batch.legs}
          getRowId={(leg) => leg.id}
          variant="embedded"
          surface="plain"
          mobileBreakpoint="xl"
          showFooter={false}
          renderMobileRow={(row) => {
            const accountLabel =
              bookmakerAccountLabelById.get(row.original.bookmakerAccountId) ??
              row.original.bookmakerAccountId;

            return (
              <LegMobileCard
                key={`${row.original.id}-mobile`}
                leg={row.original}
                index={row.index}
                operation={batch.operation}
                strategy={batch.strategy}
                accountLabel={accountLabel}
              />
            );
          }}
        />
      </FormSectionCard>
    </PageContent>
  );
}
