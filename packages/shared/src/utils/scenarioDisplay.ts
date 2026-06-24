import type { ScenarioId } from "../schemas/index.js";
import { getScenarioDescriptor } from "../schemas/index.js";
import {
  betLineModeOptions,
  hedgeAdjustmentTypeOptions,
  hedgeModeOptions,
  strategyTypeOptions,
} from "../options.js";

type LabelOption = {
  label: string;
  value: string;
};

function getStringLabel(
  options: readonly LabelOption[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function getScenarioNaturalLabel(scenarioId: ScenarioId): {
  primary: string;
  secondary: string;
} {
  const descriptor = getScenarioDescriptor(scenarioId);

  const lineModeLabel =
    descriptor.lineMode === "SINGLE"
      ? "Apuesta simple"
      : getStringLabel(betLineModeOptions, descriptor.lineMode);
  const strategyLabel = getStringLabel(
    strategyTypeOptions,
    descriptor.strategyType,
  ).toLowerCase();
  const modeLabel = getStringLabel(
    hedgeModeOptions,
    descriptor.mode,
  ).toLowerCase();
  const adjustmentLabel = descriptor.hedgeAdjustmentType
    ? ` · ${getStringLabel(
        hedgeAdjustmentTypeOptions,
        descriptor.hedgeAdjustmentType,
      ).toLowerCase()}`
    : "";

  const promoActionLabel =
    descriptor.promoAction === "GENERATE_FREEBET"
      ? "Generar freebet"
      : descriptor.promoAction === "USE_FREEBET"
        ? "Usar freebet"
        : "Sin promoción";

  return {
    primary: `${lineModeLabel} · ${strategyLabel} ${modeLabel}${adjustmentLabel}`,
    secondary: promoActionLabel,
  };
}
