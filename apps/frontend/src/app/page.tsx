"use client";

import { CircleDollarSign, Landmark, Plus, ReceiptText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableMetricValue } from "@/components/ui/table-metric-value";
import { useBetDashboardTotals } from "@/hooks/api/useBets";
import { useBookmakerAccounts } from "@/hooks/api/useBookmakerAccounts";
import { usePromotions } from "@/hooks/api/usePromotions";
import { useQualifyConditions } from "@/hooks/api/useQualifyConditions";
import {
  formatBookmakerAccountLabel,
  getBookmakerAccountTypeLabel,
} from "@/utils/bookmakerAccounts";
import {
  formatCurrencyAmount,
  formatDate,
  formatFixedPercentage,
} from "@/utils/formatters";

function SummaryMetric({
  label,
  value,
  helper,
}: {
  label: string;
  value: string | number;
  helper: string;
}) {
  return (
    <div className="border-border/70 bg-background rounded-md border px-3 py-2">
      <div className="text-muted-foreground text-[11px] font-medium tracking-[0.06em] uppercase">
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold tabular-nums">{value}</div>
      <div className="text-muted-foreground mt-0.5 truncate text-xs">
        {helper}
      </div>
    </div>
  );
}

function SectionShell({
  title,
  description,
  href,
  children,
}: {
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
        <Link href={href}>
          <Button variant="outline" size="sm">
            Abrir
          </Button>
        </Link>
      </div>
      {children}
    </section>
  );
}

export default function HomePage() {
  const betTotalsQuery = useBetDashboardTotals();
  const activePromotionsQuery = usePromotions({
    pageIndex: 0,
    pageSize: 5,
    status: "ACTIVE",
    sorting: [{ id: "timeframeEnd", desc: false }],
  });
  const pendingConditionsQuery = useQualifyConditions({
    pageIndex: 0,
    pageSize: 5,
    status: "PENDING",
    sorting: [{ id: "timeframeEnd", desc: false }],
  });
  const accountsQuery = useBookmakerAccounts({
    pageIndex: 0,
    pageSize: 5,
    sorting: [{ id: "bookmaker", desc: false }],
  });

  const totals = betTotalsQuery.data;
  const activePromotions = activePromotionsQuery.data?.data ?? [];
  const pendingConditions = pendingConditionsQuery.data?.data ?? [];
  const accounts = accountsQuery.data?.data ?? [];

  return (
    <PageContent>
      <PageHeader
        eyebrow="Inicio"
        title="Control operativo"
        description="Resumen compacto para entrar rápido en las operaciones y revisar elementos que requieren atención."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/bets/new">
              <Button size="sm">
                <ReceiptText className="mr-2 h-4 w-4" />
                Registrar apuesta
              </Button>
            </Link>
            <Link href="/deposits/new">
              <Button size="sm" variant="outline">
                <CircleDollarSign className="mr-2 h-4 w-4" />
                Registrar depósito
              </Button>
            </Link>
            <Link href="/promotions/new">
              <Button size="sm" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Nueva promoción
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <SummaryMetric
          label="Operaciones"
          value={totals?.totalBatches ?? "-"}
          helper={`${totals?.totalBets ?? 0} apuestas registradas`}
        />
        <SummaryMetric
          label="Beneficio"
          value={formatCurrencyAmount(totals?.totalProfit ?? 0)}
          helper={`Riesgo ${formatCurrencyAmount(totals?.totalRisk ?? 0)}`}
        />
        <SummaryMetric
          label="Yield medio"
          value={formatFixedPercentage(totals?.averageYield ?? 0)}
          helper="Según apuestas persistidas"
        />
        <SummaryMetric
          label="Promociones activas"
          value={activePromotionsQuery.data?.meta.rowCount ?? "-"}
          helper="Ordenadas por fecha de fin"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <SectionShell
          title="Promociones activas"
          description="Promociones abiertas con vencimiento más próximo."
          href="/promotions"
        >
          <div className="border-border/70 overflow-hidden rounded-md border">
            {activePromotions.length === 0 ? (
              <div className="text-muted-foreground px-3 py-8 text-center text-sm">
                No hay promociones activas.
              </div>
            ) : (
              <div className="divide-y">
                {activePromotions.map((promotion) => (
                  <Link
                    key={promotion.id}
                    href={`/promotions/${promotion.id}`}
                    className="hover:bg-muted/40 flex items-center justify-between gap-3 px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {promotion.name}
                      </div>
                      <div className="text-muted-foreground truncate text-xs">
                        {promotion.bookmaker}
                        {promotion.timeframeEnd
                          ? ` · fin ${formatDate(promotion.timeframeEnd)}`
                          : " · sin fecha de fin"}
                      </div>
                    </div>
                    <TableMetricValue
                      value={formatCurrencyAmount(promotion.totalBalance)}
                      tone={
                        promotion.totalBalance > 0
                          ? "positive"
                          : promotion.totalBalance < 0
                            ? "negative"
                            : "neutral"
                      }
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </SectionShell>

        <SectionShell
          title="Condiciones pendientes"
          description="Condiciones de calificación todavía sin iniciar."
          href="/qualify-conditions"
        >
          <div className="border-border/70 overflow-hidden rounded-md border">
            {pendingConditions.length === 0 ? (
              <div className="text-muted-foreground px-3 py-8 text-center text-sm">
                No hay condiciones pendientes.
              </div>
            ) : (
              <div className="divide-y">
                {pendingConditions.map((condition) => (
                  <Link
                    key={condition.id}
                    href={`/qualify-conditions/${condition.id}`}
                    className="hover:bg-muted/40 flex items-center justify-between gap-3 px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {condition.description || "Condición de calificación"}
                      </div>
                      <div className="text-muted-foreground truncate text-xs">
                        {condition.promotionName}
                        {condition.timeframeEnd
                          ? ` · fin ${formatDate(condition.timeframeEnd)}`
                          : ""}
                      </div>
                    </div>
                    <StatusBadge status={condition.status} label="Pendiente" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </SectionShell>
      </div>

      <SectionShell
        title="Cuentas"
        description="Saldos actuales y actividad por casa o exchange."
        href="/bookmaker-accounts"
      >
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
          {accounts.length === 0 ? (
            <div className="text-muted-foreground border-border/70 rounded-md border px-3 py-8 text-center text-sm md:col-span-2 xl:col-span-5">
              No hay cuentas registradas.
            </div>
          ) : (
            accounts.map((account) => {
              const total =
                account.realBalance +
                account.bonusBalance +
                account.freebetBalance;

              return (
                <Link
                  key={account.id}
                  href={`/bookmaker-accounts/${account.id}/edit`}
                  className="border-border/70 hover:bg-muted/40 rounded-md border px-3 py-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Landmark className="text-muted-foreground h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {formatBookmakerAccountLabel(account)}
                      </div>
                      <div className="text-muted-foreground truncate text-xs">
                        {getBookmakerAccountTypeLabel(account.accountType)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <TableMetricValue
                      value={formatCurrencyAmount(total)}
                      className="min-w-0 text-left"
                    />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </SectionShell>
    </PageContent>
  );
}
