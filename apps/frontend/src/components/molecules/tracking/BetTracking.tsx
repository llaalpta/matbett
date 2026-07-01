"use client";
import { Control, FieldValues } from "react-hook-form";

import { InputField } from "@/components/atoms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormFieldGrid } from "@/components/ui/form-field-grid";

interface BetTrackingProps {
  control: Control<FieldValues>;
  basePath: string;
}

export function BetTracking({ control, basePath }: BetTrackingProps) {
  return (
    <Card className="border-muted-foreground/30 border-dashed">
      <CardHeader className="pb-3">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          Seguimiento de condición de calificación por apuesta
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormFieldGrid>
          <InputField
            control={control}
            name={`${basePath}.tracking.currentAttempts`}
            label="Intentos actuales"
            type="number"
            placeholder="0"
          />
        </FormFieldGrid>

        <div className="space-y-2">
          <InputField
            control={control}
            name={`${basePath}.tracking.successfulBetId`}
            label="Apuesta completada"
            placeholder="bet_123456"
          />

          <div className="text-muted-foreground text-sm">
            <p className="mb-1">Apuestas intentadas:</p>
            <div className="bg-muted/50 rounded p-2 text-xs">
              Las apuestas vinculadas se gestionan automáticamente.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
