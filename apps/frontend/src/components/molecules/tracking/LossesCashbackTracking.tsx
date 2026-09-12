"use client";
import { Control, FieldValues } from "react-hook-form";

import { InputField } from "@/components/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface LossesCashbackTrackingProps {
  control: Control<FieldValues>;
  basePath: string;
}

export function LossesCashbackTracking({
  control,
  basePath,
}: LossesCashbackTrackingProps) {
  return (
    <Card className="border-muted-foreground/30 border-dashed">
      <CardHeader className="pb-3">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          Seguimiento de condición de cashback por pérdidas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h5 className="text-sm font-medium">Acumuladores de tracking</h5>
          <div className="grid grid-cols-2 gap-4">
            <InputField
              control={control}
              name={`${basePath}.tracking.totalStakes`}
              label="Total apostado (€)"
              type="number"
              placeholder="0"
            />
            <InputField
              control={control}
              name={`${basePath}.tracking.totalWinnings`}
              label="Total ganado (€)"
              type="number"
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField
              control={control}
              name={`${basePath}.tracking.totalLosses`}
              label="Total perdido (€)"
              type="number"
              placeholder="0"
            />
            <InputField
              control={control}
              name={`${basePath}.tracking.calculatedCashbackAmount`}
              label="Cashback calculado (€)"
              type="number"
              placeholder="0"
            />
          </div>

          <InputField
            control={control}
            name={`${basePath}.tracking.appliedMaxLimit`}
            label="Límite aplicado (€)"
            type="number"
            placeholder="0"
          />
        </div>

        <Separator />

        <div className="text-muted-foreground text-sm">
          <p className="mb-1">Apuestas calificadas:</p>
          <div className="bg-muted/50 rounded p-2 text-xs">
            Las apuestas que califican para cashback se gestionan
            automáticamente.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
