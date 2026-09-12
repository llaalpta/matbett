"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBetBatchSummaryLogic } from "@/hooks/domain/bets/useBetBatchSummaryLogic";
import { getBetScenarioLabel } from "@/utils/bets";

import { BetBatchScenarioOutcomeTable } from "./summary/BetBatchScenarioOutcomeTable";

export function BetBatchSummarySection() {
  const {
    scenarioOutcomeSummary,
    scenarioId,
    shouldShowSummary,
    mainLeg,
    hedge1Leg,
    hedge2Leg,
    hedge3Leg,
  } = useBetBatchSummaryLogic();

  if (!shouldShowSummary) {
    return null;
  }

  const scenarioLabel = getBetScenarioLabel(scenarioId);

  return (
    <Card className="max-w-full min-w-0 gap-0 overflow-hidden rounded-lg py-0 shadow-none">
      <CardHeader className="bg-muted/20 border-b px-3 py-2">
        <CardTitle className="text-sm">Cálculo estimado</CardTitle>
        <p className="text-muted-foreground mt-0.5 truncate text-xs">
          {scenarioLabel}
        </p>
      </CardHeader>
      <CardContent className="p-3">
        {scenarioOutcomeSummary ? (
          <BetBatchScenarioOutcomeTable
            summary={scenarioOutcomeSummary}
            scenarioId={scenarioId}
            mainLeg={mainLeg}
            hedge1Leg={hedge1Leg}
            hedge2Leg={hedge2Leg}
            hedge3Leg={hedge3Leg}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
