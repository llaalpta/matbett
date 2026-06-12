"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DepositQualifyConditionServerModel } from "@/types/hooks";
import {
  formatCurrency,
  formatDateTime,
  formatPercentage,
} from "@/utils/formatters";

/**
 * DepositTracking - Componente READ-ONLY para mostrar tracking de depósitos
 *
 * IMPORTANTE: Este componente NO edita datos, solo los muestra.
 * El tracking es calculado por el backend y se pasa como prop desde serverData.
 */
interface DepositTrackingProps {
  conditionServerData?: DepositQualifyConditionServerModel;
}

export function DepositTracking({ conditionServerData }: DepositTrackingProps) {
  if (!conditionServerData) {
    return (
      <Card className="border-muted-foreground/30 border-dashed">
        <CardContent className="text-muted-foreground py-6 text-center text-sm">
          No hay datos de tracking disponibles.
        </CardContent>
      </Card>
    );
  }

  const tracking = conditionServerData.tracking ?? null;
  const conditions = conditionServerData.conditions;
  const qualifyingDeposit = tracking
    ? (tracking.participatingDeposits.find(
        (deposit) => deposit.depositId === tracking.qualifyingDepositId
      ) ?? tracking.participatingDeposits[0])
    : undefined;

  if (!tracking && !conditions) {
    return (
      <Card className="border-muted-foreground/30 border-dashed">
        <CardContent className="text-muted-foreground py-6 text-center text-sm">
          No hay datos de tracking disponibles. Los datos se mostrarán cuando el
          usuario complete la condición.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-blue-900">
            Seguimiento de depósito
          </CardTitle>
          {tracking?.totalDepositedAmount && (
            <Badge variant="outline" className="bg-blue-100">
              Completado
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Esta condición admite un único depósito calificatorio. Si te
          equivocaste, edita o elimina ese depósito para registrar uno nuevo.
        </div>

        {conditions && (
          <div className="bg-muted/30 grid grid-cols-2 gap-4 rounded-md p-3 text-xs">
            {conditions.contributesToRewardValue ? (
              <>
                <div>
                  <span className="text-muted-foreground block font-semibold">
                    Importe mínimo requerido:
                  </span>
                  <span className="font-mono">
                    {conditions.minAmount !== undefined
                      ? formatCurrency(conditions.minAmount)
                      : "Sin importe"}
                  </span>
                </div>
                {conditions.maxAmount && (
                  <div>
                    <span className="text-muted-foreground block font-semibold">
                      Importe máximo:
                    </span>
                    <span className="font-mono">
                      {formatCurrency(conditions.maxAmount)}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-muted-foreground block font-semibold">
                    Porcentaje de bonus:
                  </span>
                  <span className="font-mono">
                    {conditions.bonusPercentage !== undefined
                      ? formatPercentage(conditions.bonusPercentage, "es-ES", 0)
                      : "Sin porcentaje"}
                  </span>
                </div>
              </>
            ) : (
              <div>
                <span className="text-muted-foreground block font-semibold">
                  Importe requerido:
                </span>
                <span className="font-mono">
                  {conditions.targetAmount !== undefined
                    ? formatCurrency(conditions.targetAmount)
                    : "Sin importe"}
                </span>
              </div>
            )}
            {conditions.depositCode && (
              <div>
                <span className="text-muted-foreground block font-semibold">
                  Código requerido:
                </span>
                <span className="font-mono">{conditions.depositCode}</span>
              </div>
            )}
          </div>
        )}

        {tracking ? (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-blue-900">
              Depósito realizado:
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-md border bg-white p-3">
                <div className="text-muted-foreground text-xs">
                  ID de depósito
                </div>
                <div className="font-mono text-sm">
                  {tracking.qualifyingDepositId || "Sin depósito"}
                </div>
              </div>
              <div className="rounded-md border bg-white p-3">
                <div className="text-muted-foreground text-xs">
                  Importe depositado
                </div>
                <div className="font-mono text-sm font-semibold">
                  {tracking.totalDepositedAmount
                    ? formatCurrency(tracking.totalDepositedAmount)
                    : "Sin importe"}
                </div>
              </div>
            </div>

            {qualifyingDeposit?.code && (
              <div className="rounded-md border bg-white p-3">
                <div className="text-muted-foreground text-xs">
                  Código usado
                </div>
                <div className="font-mono text-sm">
                  {qualifyingDeposit.code}
                </div>
              </div>
            )}

            {qualifyingDeposit?.depositedAt && (
              <div className="rounded-md border bg-white p-3">
                <div className="text-muted-foreground text-xs">
                  Fecha de depósito
                </div>
                <div className="font-mono text-sm">
                  {formatDateTime(qualifyingDeposit.depositedAt)}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-muted-foreground py-4 text-center text-sm">
            Esperando depósito del usuario...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
